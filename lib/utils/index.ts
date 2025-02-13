import type {
  CoreAssistantMessage,
  CoreToolMessage,
  JSONValue,
  Message,
  ProviderMetadata,
  ToolInvocation,
} from 'ai';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { customAlphabet } from "nanoid";

import type { Chat, Chunk, Message as DBMessage, DBSettings } from '@/lib/db/schema';
import absoluteUrl from 'next-absolute-url';
import { CustomReferenceStyleFile, ParsedSettings, SettingsAcademia, SettingsAdvanced, SettingsInstructions, SettingsReferenceStyles, UISettings } from '@/types';
import { createKnowledgeBase, removeKnowledgeBase } from '@/app/(chat)/actions';
import { defaultParameterValues } from '@/components/settings/advanced';
import { median, quantile } from 'd3-array';

export const nanoid = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789");

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ApplicationError extends Error {
  info: string;
  status: number;
}

export const fetcher = async (url: string) => {
  const res = await fetch(url);

  if (!res.ok) {
    const error = new Error(
      'An error occurred while fetching the data.',
    ) as ApplicationError;

    error.info = await res.json();
    error.status = res.status;

    throw error;
  }

  return res.json();
};

export const PAGINATION = 20

// Function to get the key for each page
export const getKey = (pageIndex: number, previousPageData: Chat[] | null) => {
  // If there is no previous page data or the previous page is empty, return null to stop fetching
  if (previousPageData && !previousPageData.length) return null;
  return `/api/history?page=${pageIndex + 1}&limit=${PAGINATION}`; // Adjust the API endpoint as needed
};

export function getLocalStorage(key: string) {
  if (typeof window !== 'undefined') {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
  return [];
}

export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function isValidUUID(uuid: string): boolean {
  if (!uuid) {
    return false;
  }
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

function addToolMessageToChat({
  toolMessage,
  messages,
}: {
  toolMessage: CoreToolMessage;
  messages: Array<Message>;
}): Array<Message> {
  return messages.map((message) => {
    if (message.toolInvocations) {
      return {
        ...message,
        toolInvocations: message.toolInvocations.map((toolInvocation) => {
          const toolResult = toolMessage.content.find(
            (tool) => tool.toolCallId === toolInvocation.toolCallId,
          );

          if (toolResult) {
            return {
              ...toolInvocation,
              state: 'result',
              result: toolResult.result,
            };
          }

          return toolInvocation;
        }),
      };
    }

    return message;
  });
}

export function convertToUIMessages(
  messages: Array<DBMessage>,
): Array<Message> {
  return messages.reduce((chatMessages: Array<Message>, message) => {
    if (message.role === 'tool') {
      return addToolMessageToChat({
        toolMessage: message as CoreToolMessage,
        messages: chatMessages,
      });
    }

    let textContent = '';
    const toolInvocations: Array<ToolInvocation> = [];

    if (typeof message.content === 'string') {
      textContent = message.content;
    } else if (Array.isArray(message.content)) {
      for (const content of message.content) {
        if (content.type === 'text') {
          textContent += content.text;
        } else if (content.type === 'tool-call') {
          toolInvocations.push({
            state: 'call',
            toolCallId: content.toolCallId,
            toolName: content.toolName,
            args: content.args,
          });
        }
      }
    }

    chatMessages.push({
      id: message.id,
      role: message.role as Message['role'],
      content: textContent,
      toolInvocations: toolInvocations.length !== 0 ? toolInvocations : undefined,
      createdAt: message.createdAt,
      data: message.data,
    });

    return chatMessages;
  }, []);
}

export function sanitizeResponseMessages(
  messages: Array<CoreToolMessage | CoreAssistantMessage>,
): Array<CoreToolMessage | CoreAssistantMessage> {
  const toolResultIds: Array<string> = [];

  for (const message of messages) {
    if (message.role === 'tool') {
      for (const content of message.content) {
        if (content.type === 'tool-result') {
          toolResultIds.push(content.toolCallId);
        }
      }
    }
  }

  const messagesBySanitizedContent = messages.map((message) => {
    if (message.role !== 'assistant') return message;

    if (typeof message.content === 'string') return message;

    const sanitizedContent = message.content.filter((content) =>
      content.type === 'tool-call'
        ? toolResultIds.includes(content.toolCallId)
        : content.type === 'text'
          ? content.text.length > 0
          : true,
    );

    return {
      ...message,
      content: sanitizedContent,
    };
  });

  return messagesBySanitizedContent.filter(
    (message) => message.content.length > 0,
  );
}

export function sanitizeUIMessages(messages: Array<Message>): Array<Message> {
  const messagesBySanitizedToolInvocations = messages.map((message) => {
    if (message.role !== 'assistant') return message;

    if (!message.toolInvocations) return message;

    const toolResultIds: Array<string> = [];

    for (const toolInvocation of message.toolInvocations) {
      if (toolInvocation.state === 'result') {
        toolResultIds.push(toolInvocation.toolCallId);
      }
    }

    const sanitizedToolInvocations = message.toolInvocations.filter(
      (toolInvocation) =>
        toolInvocation.state === 'result' ||
        toolResultIds.includes(toolInvocation.toolCallId),
    );

    return {
      ...message,
      toolInvocations: sanitizedToolInvocations,
    };
  });

  return messagesBySanitizedToolInvocations.filter(
    (message) =>
      message.content.length > 0 ||
      (message.toolInvocations && message.toolInvocations.length > 0),
  );
}

export function getMostRecentUserMessage(messages: Message[]) {
  const userMessages = messages.filter((message) => message.role === 'user');
  return userMessages.at(-1);
}

export function getMostRecentAssistantMessage(messages: Message[]) {
  const userMessages = messages.filter((message) => message.role === 'assistant');
  return userMessages.at(-1);
}

export function getMessageIdFromAnnotations(message: Message) {
  if (!message.annotations) return message.id;

  const [annotation] = message.annotations;
  if (!annotation) return message.id;

  // @ts-expect-error messageIdFromServer is not defined in MessageAnnotation
  return annotation.messageIdFromServer;
}

export function enumToPgEnum<T extends Record<string, any>>(
  myEnum: T,
): [T[keyof T], ...T[keyof T][]] {
  return Object.values(myEnum).map((value: any) => `${value}`) as any
}

export function parseFileName(pathname: string): string {
  const pathParts = pathname.split('/')
  return pathParts[pathParts.length - 1]?.split('.')[0] || 'Unknown'
}


export function getValueFromProviderMetadata(prop: string, providerMetadata: ProviderMetadata | undefined): any | undefined {
  if (!providerMetadata) {
    return; // Return false if providerMetadata is undefined
  }

  // Iterate over the keys of the providerMetadata object
  for (const key in providerMetadata) {
    const data = providerMetadata[key];
    if (data && typeof data === 'object' && prop in data) {
      return data[prop]
    }
  }

  return; // Return false if nothing is found
}

export function getKnowledgeBaseNamesFromRequestBody(requestBody: string) {
  const startDelimiter = '[[KB_START]]';
  const endDelimiter = '[[KB_END]]';

  // Split the string by the start delimiter
  const parts = requestBody.split(startDelimiter);
  const names = [];

  // Iterate through the parts to find knowledge base names
  for (let i = 1; i < parts.length; i++) {
    const endPart = parts[i].split(endDelimiter)[0].trim(); // Get the part before the end delimiter
    if (endPart) {
      names.push(...endPart.split(',').map(name => name.trim())); // Split by comma and trim each name
    }
  }

  return names; // Return the array of names
}

export function getValueFromMessageData(value: JSONValue | undefined, key: string): any | undefined {
  // Check if the value is undefined
  if (value === undefined) {
    return undefined;
  }

  // Check if the value is an object and not null
  if (typeof value === 'object' && value !== null) {
    // Check if it's an array
    if (Array.isArray(value)) {
      // If it's an array, you cannot access properties by key
      return undefined; // or handle it as needed
    }

    // If it's an object, check if the key exists
    if (key in value) {
      const result = value[key]; // Get the property value

      // If the result is an object, return its "value" property if it exists
      if (typeof result === 'object' && result !== null && 'value' in result) {
        return result.value // Return the "value" property
      }

      return result // Return the original result if it doesn't have a "value" property
    }
  }

  // If the value is not an object or the key doesn't exist, return undefined
  return undefined;
}

export function mapStreamingDataToMessages(streamingData: JSONValue[] | undefined, messages: Message[]): Message[] {

  if (!streamingData) return messages

  const reversedStreamingData = [...streamingData].toReversed();
  const reversedAssistantMessages = [...messages].toReversed();

  // Create a new array to hold the updated messages
  const updatedAssistantMessages = reversedAssistantMessages.map((message, index) => {
    // If the message is from the assistant, map the last streaming data
    if (reversedStreamingData.length > 0 && !message.data) {
      // Assign the last streaming data to message.data
      message.data = reversedStreamingData[index]; // Get the last element and remove it from the array
    }

    // If the message is from the user, do not modify message.data
    return message;
  });

  const updatedMessages = messages.map((message) => (
    updatedAssistantMessages.find(am => am.id == message.id)
  ))
    .filter(message => !!message)

  return updatedMessages;
}

export function convertHighlightToString(highlight: unknown): string {

  // Check if result exists
  if (!highlight) return ''

  // Check if highlight is a string
  if (typeof highlight === 'string') {
    return highlight; // Return the string directly
  }

  // Check if highlight is an array (Assistant or Tool message)
  if (Array.isArray(highlight)) {
    const h = highlight[0]
    if (typeof h === 'object' && h !== null && 'text' in h) {
      return (h as { text: string }).text || ''; // Return text or empty string if text is undefined
    }
  }

  return ''

}

export function getShareUrl(shareId: string) {
  'use client'
  let origin: string = ''

  try {
    origin = absoluteUrl().origin
  } catch (error) {
    // Do nothing. If window is undefined
  }
  return `${origin}/share/${shareId}`
}

export function getChatUrl(chatId: string) {
  let origin: string = ''

  try {
    origin = absoluteUrl().origin
  } catch (error) {
    // Do nothing. If window is undefined
  }
  return `${origin}/chat/${chatId}`
}

export function convertToUISettings(dbSettings: DBSettings): UISettings {

  return {
    ...dbSettings,
    instructions: dbSettings.instructions as SettingsInstructions,
    academia: dbSettings.academia as SettingsAcademia,
    advanced: dbSettings.advanced as SettingsAdvanced,
  } as UISettings;

}

export function convertToDBSettings(uiSettings: Partial<UISettings>): DBSettings {

  return {
    userId: uiSettings.userId,
    instructions: uiSettings.instructions as JSONValue[],
    academia: uiSettings.academia as JSONValue[],
    advanced: uiSettings.advanced as JSONValue[],
  } as DBSettings;
}

// Must be client for fetch to work
export async function uploadCustomReferenceStyleFile(file: File, knowledgeBaseId?: string) {


  // First upload
  if (!knowledgeBaseId) {
    knowledgeBaseId = (await createKnowledgeBase({ name: 'READ_ONLY' }))?.id
  }

  if (!knowledgeBaseId) {
    throw new Error("KnowledgeBaseId is null")
  }

  const formData = new FormData();
  formData.append('file', file);

  const apiUrl = `/api/knowledge-bases/files/upload?knowledgeBaseId=${knowledgeBaseId}`

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData,
    });

    if (response.ok) {
      const data = await response.json();
      const { url, pathname, contentType } = data;

      return {
        url: url as string,
        name: file.name,
        pathname: pathname as string,
        contentType: contentType as string,
        size: file.size,
        lastModifiedAt: file.lastModified,
        knowledgeBaseId
      } as CustomReferenceStyleFile;
    }

    const { error } = await response.json();
    throw new Error(error)

  } catch (error) {
    console.error('Failed to upload file', error);
    throw error
  }
}

// Must be client for fetch to work
export async function deleteCustomReferenceStyleFile(knowledgeBaseId: string, fileUrl: string, deleteKnowledgeBase: boolean = true) {

  const apiUrl = `/api/knowledge-bases/files/delete?fileUrls=${encodeURIComponent(JSON.stringify([fileUrl]))}`;

  try {
    const response = await fetch(apiUrl, {
      method: 'DELETE',
    });

    if (response.ok) {

      deleteKnowledgeBase && await removeKnowledgeBase(knowledgeBaseId)

    } else {
      const { error } = await response.json();
      throw new Error(error)
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

export function parseSettings(settings: UISettings | undefined): ParsedSettings {
  const parsed: ParsedSettings = {};

  if (!settings) return parsed

  if (settings.instructions) {
    parsed["Custom Instructions"] = {};
    if (settings.instructions.background?.active) {
      parsed["Custom Instructions"]["Background info"] = 'Active';
    }
    if (settings.instructions.base?.active) {
      parsed["Custom Instructions"]["Base prompt"] = 'Active';
    }

    if (parsed["Custom Instructions"] && Object.keys(parsed["Custom Instructions"]).length === 0) {
      delete parsed["Custom Instructions"]
    }
  }

  if (settings.academia?.referenceStyle && settings.academia.referenceStyle.value !== SettingsReferenceStyles.DEFAULT) {
    parsed["Academia"] = {};
    parsed["Academia"]["Reference Style"] = settings.academia.referenceStyle.value;
  }

  if (settings.advanced?.specialModes) {
    parsed["Special Modes"] = {};
    for (const key in settings.advanced?.specialModes) {
      if (settings.advanced?.specialModes.hasOwnProperty(key)) {
        const modeName = key.replace("is", "").replace(/([A-Z])/g, ' $1').trim();
        const isEnabled = settings.advanced.specialModes[key as keyof typeof settings.advanced.specialModes]
        if (!isEnabled) continue
        parsed["Special Modes"][modeName] = 'Enabled';
      }
    }

    if (parsed["Special Modes"] && Object.keys(parsed["Special Modes"]).length === 0) {
      delete parsed["Special Modes"]
    }
  }

  if (settings.advanced?.parameters) {
    parsed["Advanced"] = {};
    for (const key in settings.advanced.parameters) {
      if (settings.advanced.parameters.hasOwnProperty(key)) {
        const value = settings.advanced.parameters[key as keyof typeof settings.advanced.parameters];
        const isDefault = value === defaultParameterValues[key as keyof typeof defaultParameterValues];
        if (isDefault) continue
        let paramName = key.replace(/([A-Z])/g, ' $1').trim();
        paramName = paramName.charAt(0).toUpperCase() + paramName.slice(1);
        parsed["Advanced"][paramName] = value;
      }
    }

    if (parsed["Advanced"] && Object.keys(parsed["Advanced"]).length === 0) {
      delete parsed["Advanced"]
    }
  }

  return parsed;
}

export interface SimilarityChunk {
  id: string;
  similarity: number;
  // Add other relevant properties if necessary
}

interface SensitivityParameters {
  topK: number;
  similarityThreshold: number;
  top_p: number;
  min_p: number;
}

/**
 * Maps the user-defined sensitivity to retrieval parameters.
 * @param sensitivity - The retrieval sensitivity (1 to 10).
 * @param chunksWithSimilarity - Array of chunks with similarity scores.
 * @returns An object containing topK, similarityThreshold, top_p, and min_p.
 */
export function mapSensitivity(sensitivity: number, chunksWithSimilarity: SimilarityChunk[]): SensitivityParameters {
  const clamped = Math.max(1, Math.min(10, Math.round(sensitivity)));

  // Dynamic topK with linear growth, capped at 150
  const topK = Math.min(Math.floor(15 * clamped), 150); // Sensitivity 10 => 150

  // Extract and sort similarities in ascending order
  const similarities = chunksWithSimilarity
    .map(c => c.similarity)
    .sort((a, b) => a - b);

  // Determine similarity threshold based on percentile
  let similarityThreshold: number;

  if (similarities.length < 20) {
    // For small datasets, use median to determine threshold
    similarityThreshold = median(similarities) || 0.70;
  } else {
    // For larger datasets, use percentile
    const percentile = 1 - clamped / 20; // sensitivity 1 => 0.95, 10 => 0.50
    similarityThreshold = quantile(similarities, percentile) || 0.70;
  }

  // Dynamic top_p and min_p based on sensitivity
  const top_p = Math.max(0.10, 0.95 - (clamped - 1) * 0.05); // Ensure it doesn't go below 0.10
  const min_p = Math.max(0.10, 0.50 - (clamped - 1) * 0.04); // Ensure it doesn't go below 0.10

  return { topK, similarityThreshold, top_p, min_p };
}

/**
 * Retrieves top P chunks based on cumulative similarity.
 * @param chunks - Array of chunks sorted by descending similarity.
 * @param top_p - Cumulative similarity threshold.
 * @param min_p - Minimum similarity threshold for inclusion.
 * @returns Array of selected chunks.
 */
export function getTopPChunks(chunks: SimilarityChunk[], top_p: number, min_p: number): SimilarityChunk[] {
  let cumulative = 0;
  const selectedChunks: SimilarityChunk[] = [];

  for (const chunk of chunks) {
    if (chunk.similarity < min_p) break; // Stop if chunk similarity is below minimum threshold
    cumulative += chunk.similarity;
    selectedChunks.push(chunk);
    if (cumulative >= top_p) break;
  }

  return selectedChunks;
}

export async function getGenerationCost(generationId: string) {

  let cost: number = 0

  try {
    const generation = await fetch(
      `https://openrouter.ai/api/v1/generation?id=${generationId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const stats = await generation.json();

    console.log("Generation stats: ", stats)

    if ("total_cost" in stats) {
      cost = stats.total_cost as number
    }
  } catch (error) {
    console.error("Failed to fetch OpenRouter generation (total_cost)")
  } finally {
    return cost
  }
} 
