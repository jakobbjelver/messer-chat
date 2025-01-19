import type {
  CoreAssistantMessage,
  CoreMessage,
  CoreToolMessage,
  JSONValue,
  LanguageModelUsage,
  Message,
  ProviderMetadata,
  ToolInvocation,
} from 'ai';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { customAlphabet } from "nanoid";

import type { Chat, Message as DBMessage } from '@/lib/db/schema';
import { SearchResult } from '@/components/app-sidebar';
import absoluteUrl from 'next-absolute-url';
import { useIsClient } from 'usehooks-ts';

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
  return `/api/history?page=${pageIndex}&limit=${PAGINATION}`; // Adjust the API endpoint as needed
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

export function getMostRecentUserMessage(messages: Array<CoreMessage>) {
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

  const reversedStreamingData = [...streamingData];

  // Create a new array to hold the updated messages
  const updatedMessages = messages.toReversed().map((message) => {
    // If the message is from the assistant, map the last streaming data
    if (message.role === 'assistant') {
      if (reversedStreamingData.length > 0) {
        // Assign the last streaming data to message.data
        message.data = reversedStreamingData.pop(); // Get the last element and remove it from the array
      }
    }
    // If the message is from the user, do not modify message.data
    return message;
  });

  return updatedMessages.reverse();
}

export function findMessageTextContentInSearchResult(searchResults: SearchResult[], chatId: string): string {
  const result = searchResults.find(result => result.chat.id === chatId);

  // Check if result exists
  if (result) {
    const message = result.messages[result.messages.length - 1]; // Get the last message

    // Check if message.content is a string
    if (typeof message.content === 'string') {
      return message.content; // Return the string directly
    }

    // Check if message.content is an array
    if (Array.isArray(message.content) && message.content.length > 0) {
      const content = message.content[0]; // Get the first element of the array
      if (typeof content === 'object' && content !== null && 'text' in content) {
        return (content as { text: string }).text || ''; // Return text or empty string if text is undefined
      }
    }
  }

  return ''; // Return empty string if no result or content is not valid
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

