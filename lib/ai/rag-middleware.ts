import { auth } from "@/app/(auth)/auth";
import { openai } from "@ai-sdk/openai";
import {
  cosineSimilarity,
  embed,
  Experimental_LanguageModelV1Middleware,
  generateObject,
  generateText,
  LanguageModelV1CallOptions,
  LanguageModelV1Prompt
} from "ai";
import { z } from "zod";
import { getChunksByKnowledgeBases, getKnowledgeBasesByUserId, saveMessages } from "../db/queries";

// schema for validating the custom provider metadata
const selectionSchema = z.object({
  files: z.object({
    selection: z.array(z.string()),
  }),
});

export const ragMiddleware: Experimental_LanguageModelV1Middleware = {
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
      model: openai("gpt-4o-mini", { structuredOutputs: true }),
      output: "enum",
      enum: ["implied", "reference", "other"],
      system: "classify the user message as to either imply the knowledge of certain documents, or reference certain documents or external information not present in your training.",
      prompt: lastUserMessageContent,
    });

    // only use RAG for questions
    if (classification !== "implied" && classification !== "reference") {
      messages.push(recentMessage);
      return params;
    }

    // Use hypothetical document embeddings:
    const { text: hypotheticalAnswer } = await generateText({
      // fast model for generating hypothetical answer:
      model: openai("gpt-4o-mini", { structuredOutputs: true }),
      system: "Answer the user's question or follow the instruction:",
      prompt: lastUserMessageContent,
    });

    // Embed the hypothetical answer
    const embeddingPromise = embed({
      model: openai.embedding("text-embedding-3-small"),
      value: hypotheticalAnswer,
    });

    // find relevant chunks based on the selection
    const chunksBySelectionPromise = getChunksByKnowledgeBases({
      knowledgeBaseIds: selection,
    });

    const knowledgeBasesPromise = getKnowledgeBasesByUserId({id: session.user?.id || ''})

    const [embeddingResponse, chunksBySelection, knowledgeBases] = await Promise.all([
      embeddingPromise,
      chunksBySelectionPromise,
      knowledgeBasesPromise
    ])

    const chunksWithSimilarity = chunksBySelection.map((chunk) => ({
      ...chunk,
      similarity: cosineSimilarity(
        embeddingResponse.embedding,
        chunk.embedding,
      ),
    }));

    // rank the chunks by similarity and take the top K
    chunksWithSimilarity.sort((a, b) => b.similarity - a.similarity);
    const k = 10;
    const topKChunks = chunksWithSimilarity.slice(0, k);

    // add the chunks to the last user message
    messages.push({
      role: "user",
      content: [
        ...recentMessage.content,
        {
          type: "text",
          text: "Here is some relevant information, which might be refered to artefacts related to document files, that you can use to answer the question or follow the instruction:",
        },
        ...topKChunks.map((chunk) => ({
          type: "text" as const,
          text: chunk.content,
        })),
      ],
    });


    return { ...params, prompt: messages, providerMetadata: { knowledgeBases: { value: knowledgeBases.join(', ') } } };
  },
};
