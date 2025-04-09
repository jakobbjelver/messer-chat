'use server';

import { CoreMessage, type CoreUserMessage, cosineSimilarity, embed, generateObject, generateText, Message } from 'ai';
import { cookies } from 'next/headers';
import { DEFAULT_MODEL_NAME, models, ModelProvider, DEFAULT_EMBEDDING_NAME, DEFAULT_MODEL_NAME_LIGHT } from '@/lib/ai/models';

import { customModel } from '@/lib/ai';
import { z } from 'zod';
import { auth } from '../(auth)/auth';
import { deleteKnowledgeBase, getSettingsByUserId, saveKnowledgeBase, upsertSettings, updateUserName, getStatsByUserId, getChunksByFilePaths, deleteMessageById } from '@/lib/db/queries';
import urlMetadata from 'url-metadata';
import { chatTitlePrompt, referenceStyleSystemPrompt, suggestedActionsPrompt } from '@/lib/ai/prompts';
import { ChatTool, SettingsAcademia, SettingsReferenceStyles, SettingsStats, UISettings } from '@/types';
import { DBSettings } from '@/lib/db/schema';
import { convertToDBSettings, convertToUISettings } from '@/lib/utils';
import { google } from '@ai-sdk/google';

export async function saveModelId(model: string) {
  const cookieStore = await cookies();
  cookieStore.set('model-id', model);
}

export async function getModelId() {
  const cookieStore = await cookies();
  const modelIdFromCookie = cookieStore.get('model-id')?.value;

  const selectedModelId =
    models.find((model) => model.id === modelIdFromCookie)?.id ||
    DEFAULT_MODEL_NAME;

  return selectedModelId
}

export async function clearCookies() {
  const cookieStore = await cookies();
  cookieStore.getAll().forEach((cookie) => {
    cookieStore.delete(cookie.name);
  });
}

export interface KnowledgeBaseActionState {
  status:
  | 'idle'
  | 'in_progress'
  | 'success'
  | 'failed'
  | 'invalid_data';
}

const knowledgeBaseFormSchema = z.object({
  name: z.string().min(1),
});

export const addKnowledgeBase = async (
  _: KnowledgeBaseActionState,
  formData: FormData,
): Promise<KnowledgeBaseActionState> => {
  try {

    const validatedData = knowledgeBaseFormSchema.parse({
      name: formData.get('name'),
    });

    const userId = (await auth())?.user?.id

    if (!userId) {
      return { status: 'failed' };
    }

    await saveKnowledgeBase(
      { name: validatedData.name, userId }
    );

    return { status: 'success' };
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.log("Invalid knowledge base form data: ", error)
      return { status: 'invalid_data' };
    }

    return { status: 'failed' };
  }
};

export const createKnowledgeBase = async (
  { name }: { name: string },
) => {

  const userId = (await auth())?.user?.id

  if (!userId) return

  return await saveKnowledgeBase(
    { name, userId }
  );
};

export const removeKnowledgeBase = async (
  id: string
): Promise<void> => {
  try {

    const userId = (await auth())?.user?.id

    if (!userId) {
      return;
    }

    await deleteKnowledgeBase(
      id
    );

  } catch (error) {
    console.error(error)
    throw error
  }
};

export const removeMessage = async (
  id: string
): Promise<void> => {
  try {

    const userId = (await auth())?.user?.id

    if (!userId) {
      return;
    }

    await deleteMessageById({
      id
    });

  } catch (error) {
    console.error(error)
    throw error
  }
};

export async function generateTitleFromMessages({
  messages,
}: {
  messages: Message[];
}) {
  const { text: title } = await generateText({
    model: customModel(DEFAULT_MODEL_NAME_LIGHT, ModelProvider.GOOGLE),
    system: chatTitlePrompt,
    prompt: JSON.stringify(messages),
  });

  return title;
}

export type SuggestedAction = {
  displayTitle: string;
  displayText: string
  prompt: string
} | null

export async function generateSuggestedActions() {

  const { object: suggestedActions } = await generateObject({
    model: customModel(DEFAULT_MODEL_NAME_LIGHT, ModelProvider.GOOGLE),
    output: 'array',
    temperature: 1,
    schema: z.object({
      displayTitle: z
        .string()
        .describe('First part of display message, e.g. Search for and brief me. Around 20 characters.'),
      displayText: z
        .string()
        .describe('Second part of display message, e.g. about the latest news. Around 30 characters.'),
      prompt: z
        .string()
        .describe('Full message that is detailed and will be an understandable prompt for the AI, e.g. Search and summarize the latest news'),
    }),
    prompt: suggestedActionsPrompt,
  });

  return suggestedActions as SuggestedAction[];
}

export async function getReferenceStyleContentFromUserMessage(
  referenceStyle: SettingsAcademia['referenceStyle'],
  lastUserMessageContent: string
) {
  if (referenceStyle?.value == SettingsReferenceStyles.CUSTOM && referenceStyle?.custom?.pathname) {

    // Use hypothetical document embeddings:
    const { text: hypotheticalAnswer } = await generateText({
      // fast model for generating hypothetical answer:
      model: google(DEFAULT_MODEL_NAME_LIGHT, { structuredOutputs: true }),
      system: referenceStyleSystemPrompt,
      prompt: lastUserMessageContent,
    });

    // Embed the hypothetical answer
    const embeddingPromise = embed({
      model: google.textEmbeddingModel(DEFAULT_EMBEDDING_NAME),
      value: hypotheticalAnswer,
    });

    // find relevant chunks based on the reference style guide
    const chunksBySelectionPromise = getChunksByFilePaths({
      filePaths: [referenceStyle?.custom?.pathname],
    });

    const [embeddingResponse, chunksBySelection] = await Promise.all([
      embeddingPromise,
      chunksBySelectionPromise,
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

    return topKChunks.map(chunk => chunk.content).join(' ')

  }
}

interface LinkMetadata {
  title?: string;
  description?: string;
  favicon?: string;
  siteName?: string;
}

function extractDomainName(url: string): string | undefined {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname.replace(/^www\./, '');
  } catch (error) {
    console.error("Error parsing URL:", error);
    return undefined;
  }
}

function extractSiteNameFromTitle(title: string): string | undefined {
  const delimiters = [" - ", " | "];

  for (const delimiter of delimiters) {
    const delimiterIndex = title.indexOf(delimiter);
    if (delimiterIndex !== -1) {
      return title.slice(0, delimiterIndex).trim();
    }
  }
  return title.trim();
}

export async function getLinkMetadata(url: string): Promise<LinkMetadata> {
  try {
    const metadata = await urlMetadata(url);

    const siteName = metadata.siteName || metadata.publisher || metadata.source || metadata['og:site_name'] || metadata.provider || metadata.author

    return {
      title: metadata.title,
      description: metadata.description,
      favicon: metadata.image || metadata.icon?.href || metadata.shortcutIcon?.href || (metadata.favicons && metadata.favicons[0] && metadata.favicons[0].href),
      siteName: extractDomainName(metadata.url) || extractSiteNameFromTitle(siteName),
    };
  } catch (error) {
    console.error("Error fetching metadata:", error);
    return {};
  }
}

export async function saveSettings(updatedSettings: Partial<UISettings>) {
  const userId = (await auth())?.user?.id

  if (!userId || !updatedSettings) return null

  updatedSettings.userId = userId

  const dbSettings = convertToDBSettings(updatedSettings)

  return await upsertSettings(dbSettings)

}

export async function getSettings(): Promise<UISettings | null> {
  const userId = (await auth())?.user?.id

  if (!userId) return null

  const dbSettings: DBSettings = await getSettingsByUserId(userId)

  if (!dbSettings) return null

  const uiSettings = convertToUISettings(dbSettings)

  return uiSettings

}

export async function getStats(): Promise<SettingsStats | null> {
  const userId = (await auth())?.user?.id

  if (!userId) return null

  return await getStatsByUserId(userId)
}

