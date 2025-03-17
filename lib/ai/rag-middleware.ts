import { auth } from "@/app/(auth)/auth";
import {
  cosineSimilarity,
  embed,
  LanguageModelV1Middleware,
  generateObject,
  generateText,
} from "ai";
import { z } from "zod";
import { getChunksByKnowledgeBases, getKnowledgeBasesByUserId, getSettingsByUserId } from "../db/queries";
import { google } from "@ai-sdk/google";
import { DEFAULT_EMBEDDING_NAME, DEFAULT_MODEL_NAME, DEFAULT_MODEL_NAME_LIGHT } from "./models";
import { classificationPrompt, ragPrompt } from "./prompts";
import { getTopPChunks, mapSensitivity, SimilarityChunk } from "../utils";
import { getSettings } from "@/app/(chat)/actions";
import { Chunk } from "../db/schema";

// schema for validating the custom provider metadata
const selectionSchema = z.object({
  files: z.object({
    selection: z.array(z.string()),
  }),
});

export const ragMiddleware: LanguageModelV1Middleware = {
  transformParams: async ({ params }) => {
    const session = await auth();

    if (!session) return params; // no user session

    const { prompt: messages, providerMetadata } = params;

    // validate the provider metadata with Zod:
    const { success, data } = selectionSchema.safeParse(providerMetadata);

    if (!success) return params; // no files selected (empty)

    const selection = data.files.selection;

    const recentMessage = messages.pop();

    // return if the message is the system message, or no knowledge base selected
    if (!recentMessage || recentMessage.role !== "user" || selection.length === 0) {
      if (recentMessage) {
        messages.push(recentMessage);
      }

      return params;
    }

    console.log("Using RAG")

    const lastUserMessageContent = recentMessage.content
      .filter((content) => content.type === "text")
      .map((content) => content.text)
      .join("\n");

    // Classify the user prompt as whether it requires more context or not
    const { object: classification } = await generateObject({
      // fast model for classification:
      model: google(DEFAULT_MODEL_NAME_LIGHT, { structuredOutputs: true }),
      output: "enum",
      enum: ["implied", "reference", "other"],
      system: classificationPrompt,
      prompt: lastUserMessageContent,
    });

    console.log("Classification: ", classification)

    // only use RAG for questions
    if (classification !== "implied" && classification !== "reference") {
      messages.push(recentMessage);
      return params;
    }

    // Use hypothetical document embeddings:
    const { text: hypotheticalAnswer } = await generateText({
      // fast model for generating hypothetical answer:
      model: google(DEFAULT_MODEL_NAME_LIGHT, { structuredOutputs: true }),
      system: "Answer the user's question or follow the instruction:",
      prompt: lastUserMessageContent,
    });

    // Embed the hypothetical answer
    const embeddingPromise = embed({
      model: google.textEmbeddingModel(DEFAULT_EMBEDDING_NAME),
      value: hypotheticalAnswer,
    });

    // find relevant chunks based on the selection
    const chunksBySelectionPromise = getChunksByKnowledgeBases({
      knowledgeBaseIds: selection,
    }) as Promise<Chunk[]>;

    const knowledgeBasesPromise = getKnowledgeBasesByUserId({ id: session.user?.id || '' })

    const settingsPromise = getSettings()

    const [embeddingResponse, chunksBySelection, knowledgeBases, settings] = await Promise.all([
      embeddingPromise,
      chunksBySelectionPromise,
      knowledgeBasesPromise,
      settingsPromise
    ])

    const chunksWithSimilarity = chunksBySelection.map((chunk) => ({
      ...chunk,
      similarity: cosineSimilarity(
        embeddingResponse.embedding,
        chunk.embedding,
      ),
    }));


    const RETRIEVAL_SENSITIVITY = settings?.advanced?.parameters?.retrievalSensitivity || 5; // Default to 5 if not provided
    const { topK, similarityThreshold, top_p, min_p } = mapSensitivity(RETRIEVAL_SENSITIVITY, chunksWithSimilarity);

    // Rank the chunks by similarity in descending order
    const sortedChunks = [...chunksWithSimilarity].sort((a, b) => b.similarity - a.similarity);

    // Log initial retrieval parameters
    console.log(
      `Retrieval Sensitivity: ${RETRIEVAL_SENSITIVITY}, Top K: ${topK}, Similarity Threshold: ${similarityThreshold.toFixed(2)}, Top P: ${top_p.toFixed(2)}, Min P: ${min_p.toFixed(2)}`
    );

    // Log sorted similarities for debugging
    console.log("Chunk similarities (sorted): ", sortedChunks.map(chunk => chunk.similarity).join(", "));

    // Filter chunks based on the dynamic similarity threshold
    const filteredChunks = sortedChunks.filter(chunk => chunk.similarity >= similarityThreshold);

    // Select the top K chunks
    const topKChunks = filteredChunks.slice(0, topK);

    // Alternatively, use top_p and min_p to select chunks
    const topPChunks = getTopPChunks(sortedChunks, top_p, min_p);

    // Combine both methods: prioritize topPChunks, fallback to topKChunks if necessary
    // Alternatively, you can merge them based on requirements
    const finalChunks = topPChunks.concat(topKChunks);

    // Log final selection
    console.log("Final chunks similarity: ", finalChunks.map(chunk => chunk.similarity).join(", "));

    // Handle cases where the most similar chunk is not relevant
    if (finalChunks.length === 0 || (finalChunks[0].similarity > 0.95 && finalChunks.length === 1)) {
      if (recentMessage && messages) {
        messages.push(recentMessage);
      }
      console.log(
        "No relevant chunks found in knowledge base or only highly similar chunk exists. Top similarity: ",
        finalChunks.length > 0 ? finalChunks[0].similarity : "N/A"
      );
      return params;
    }

    // Continue with processing the finalChunks as needed

    const usedKnowledgeBaseIds = finalChunks.map(chunk => chunk.knowledgeBaseId)
    const usedKnowledgeBaseNames =
      knowledgeBases
        .filter(knowledgeBase => usedKnowledgeBaseIds.includes(knowledgeBase.id))
        .map(knowledgeBase => knowledgeBase.name)

    console.log("Used knowledge bases: ", usedKnowledgeBaseNames.join(', '))

    const finalChunksWithMetadata = finalChunks.map(chunk => {
      return {
        ...chunk,
        content: ` --- [Content ID: ${chunk.id}] [Content name: ${chunk.filePath.split('/').at(-1)}] [Content similarity score: ${chunk.similarity}] [Content text: ` + chunk.content + '] --- '
      }
    })

    // add the chunks to the last user message
    messages.push({
      role: "user",
      content: [
        ...recentMessage.content,
        {
          type: "text",
          text: ragPrompt,
        },
        ...finalChunksWithMetadata.map((chunk) => ({
          type: "text" as const,
          text: chunk.content,
        })),
        {
          type: "text",
          text: `Ignore this: [[KB_START]]${usedKnowledgeBaseNames.join(', ')}[[KB_END]]`,
        },
      ],
    }
    );



    return { ...params, prompt: messages };
  },
};
