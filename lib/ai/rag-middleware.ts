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
import { DEFAULT_EMBEDDING_NAME, DEFAULT_MODEL_NAME } from "./models";
import { classificationPrompt, ragPrompt } from "./prompts";
import { mapSensitivity } from "../utils";
import { getSettings } from "@/app/(chat)/actions";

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
      model: google(DEFAULT_MODEL_NAME, { structuredOutputs: true }),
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
      model: google(DEFAULT_MODEL_NAME, { structuredOutputs: true }),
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
    });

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

    // Define the Retrieval Sensitivity parameter (1 to 10)
    const RETRIEVAL_SENSITIVITY = settings?.advanced?.parameters?.retrievalSensitivity || 5; // Default to 5 if not provided

    const { topK, similarityThreshold } = mapSensitivity(RETRIEVAL_SENSITIVITY);

    // Rank the chunks by similarity in descending order
    chunksWithSimilarity.sort((a, b) => b.similarity - a.similarity);

    // Filter chunks based on the dynamic similarity threshold
    const filteredChunks = chunksWithSimilarity.filter(chunk => chunk.similarity >= similarityThreshold);

    // Select the top K chunks
    const topKChunks = filteredChunks.slice(0, topK);

    console.log(
      `Retrieval Sensitivity: ${RETRIEVAL_SENSITIVITY}, Top K: ${topK}, Similarity Threshold: ${similarityThreshold.toFixed(
        2
      )}`
    );
    console.log("Top K chunks similarity: ", topKChunks.map(chunk => chunk.similarity).join(", "));

    // Handle cases where the most similar chunk is not relevant
    if (topKChunks.length === 0 || topKChunks[0].similarity > 0.95) {
      if (recentMessage) {
        messages.push(recentMessage);
      }
      console.log(
        "No relevant chunks found in knowledge base. Top similarity: ",
        topKChunks.length > 0 ? topKChunks[0].similarity : "N/A"
      );
      return params;
    }

    // Continue with processing the topKChunks as needed

    const usedKnowledgeBaseIds = topKChunks.map(chunk => chunk.knowledgeBaseId)
    const usedKnowledgeBaseNames =
      knowledgeBases
        .filter(knowledgeBase => usedKnowledgeBaseIds.includes(knowledgeBase.id))
        .map(knowledgeBase => knowledgeBase.name)

    console.log("Used knowledge bases: ", usedKnowledgeBaseNames.join(', '))

    // add the chunks to the last user message
    messages.push({
      role: "user",
      content: [
        ...recentMessage.content,
        {
          type: "text",
          text: ragPrompt,
        },
        ...topKChunks.map((chunk) => ({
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
