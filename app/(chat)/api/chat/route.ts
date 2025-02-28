import {
  type Attachment,
  type Message,
  convertToCoreMessages,
  createDataStreamResponse,
  smoothStream,
  streamText,
  tool,
} from 'ai';
import { z } from 'zod';
import * as mathjs from 'mathjs';

import { auth } from '@/app/(auth)/auth';
import { customModel } from '@/lib/ai';
import { ModelProvider, models } from '@/lib/ai/models';
import { getSystemPrompt } from '@/lib/ai/prompts';
import {
  adminProtect,
  deleteChatById,
  getChatById,
  getChunksByFilePaths,
  saveChat,
  saveMessages,
  updateChatById,
} from '@/lib/db/queries';
import {
  generateUUID,
  getGenerationCost,
  getKnowledgeBaseNamesFromRequestBody,
  getMostRecentAssistantMessage,
  getMostRecentUserMessage,
  getValueFromProviderMetadata,
  isValidUUID,
  sanitizeResponseMessages,
} from '@/lib/utils';

import { generateTitleFromMessages, getReferenceStyleContentFromUserMessage, getSettings } from '../../actions';
import { createAISDKTools } from '@agentic/ai-sdk'
import { BingClient } from '@agentic/bing'
import { WikipediaClient } from '@agentic/wikipedia'
import axios from 'axios';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import _ from 'lodash'
import { Chat } from '@/lib/db/schema';
import { formatDuration, interval, intervalToDuration } from 'date-fns';
import { ChatTool, ChatToolTypes, SettingsReferenceStyles } from '@/types';

export const maxDuration = 60;

type AllowedTools =
  | 'browse'
  | 'calculate';

const tools: AllowedTools[] = [
  'browse',
  'calculate',
];

export type BrowseResponse = {
  title: string;
  content: string;
  url: string;
  isError?: boolean;
}

export type CalculateResponse = {
  result: string;
  expression: string;
}

const bing = new BingClient()
const wikipedia = new WikipediaClient()

const calculate = tool({
  description:
    'A tool for evaluating mathematical expressions. ' +
    'Example expressions: ' +
    "'1.2 * (2 + 4.5)', '12.7 cm to inch', 'sin(45 deg) ^ 2'.",
  parameters: z.object({ expression: z.string() }),
  execute: async ({ expression }) => {
    return {
      result: mathjs.evaluate(expression),
      expression
    } as CalculateResponse
  },
})

// Define the scrape tool
const browse = tool({
  description:
    'A tool for accessing websites and reading the web page content. Only use when asked for or apparent in the context.' +
    'Example usage: access the website by providing a URL.',
  parameters: z.object({
    url: z.string(), // Using .url() will cause error with Gemini
  }),
  execute: async ({ url }) => {
    try {
      // Fetch the HTML content of the page
      const response = await axios.get(url);
      const html = response.data;

      // Load the HTML into cheerio
      const $ = cheerio.load(html);

      // Extract the main content (you can adjust the selector as needed)
      const mainContent = $('body').html(); // You can refine this to target specific elements

      // Convert HTML to Markdown
      const turndownService = new TurndownService();

      if (!mainContent) {
        throw new Error('No main content present on page')
      }

      const content = turndownService.turndown(mainContent);

      // You can extract specific elements if needed, or return the entire HTML
      // For example, to get the title of the page:
      const title = $('title').text();

      return {
        title, // Return the title as an example
        content,
        url
      } as BrowseResponse;
    } catch (error: any) {
      console.error('Error during web scraping:', error);
      return {
        title: 'Failed to access website', // Return the title as an example
        content: error?.message || 'An unknown error occured',
        url,
        isError: true
      } as BrowseResponse;
    }
  },
});


export async function POST(request: Request) {

  const startTime = new Date()

  const {
    id,
    messages,
    modelId,
    selectedKnowledgeBaseIds,
    chatTools
  }: {
    id: string;
    messages: Array<Message>;
    modelId: string;
    selectedKnowledgeBaseIds: string[] | [];
    chatTools: ChatTool[]
  } = await request.json()
    .catch((error) => {
      console.error("Failed parsing request body: ", error)
      return new Response('Not allowed', { status: 405 });
    })

  try {

    const session = await auth();

    // Regular/regenerative retry, used to replace/upsert the last assistant message (it did save), should not save the last user message (it is already saved)
    const retryMessageId = request.headers.get('retryMessageId') !== 'null' ? request.headers.get('retryMessageId') : null;

    // Error retry, should not replace the last assistant message (it did not save) NOR save the last user message (it is already saved)
    const isErrorRetry = request.headers.get('retryMessageId') === 'null'

    if (!session || !session.user || !session.user.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    const model = models.find((model) => model.id === modelId);

    if (!model) {
      return new Response('Model not found', { status: 404 });
    }

    console.log("MESSAGES: ", JSON.stringify(messages))

    const userMessage = getMostRecentUserMessage(messages);

    if (!userMessage) {
      return new Response('No user message found', { status: 400 });
    }

    const settingsPromise = getSettings()
    const chatPromise = getChatById({ id }); // Needed for checking if first message/new chat below?

    const [settings, chat] = await Promise.all([settingsPromise, chatPromise])

    // First time or every 3 system messages
    if (!chat || (messages.length + 1) % 6 === 0) {
      const title = await generateTitleFromMessages({ messages: messages });
      await saveChat({ id, userId: session.user.id, title }); // Upsert query that also works for updates
    }

    const latestFileAttachments = messages.at(-1)?.experimental_attachments?.map((attachment) => {
      return {
        ...attachment,
      };
    });

    // Do not save last user message if it is a retry (otherwise 2 user messages in a row)
    !retryMessageId && !isErrorRetry && await saveMessages({
      messages: [
        {
          ...userMessage,
          id: generateUUID(),
          createdAt: new Date(),
          chatId: id,
          parts: [{type: "text", text: userMessage.content}],
          data: {
            fileAttachments: {
              value: latestFileAttachments || ''
            }
          }
        },
      ],
    });

    const parameters = settings?.advanced?.parameters;
    const isCoderMode = settings?.advanced?.specialModes?.isCoder;

    // Coding mode forces temperature to 0
    isCoderMode && parameters && (parameters.temperature = 0);

    const customReferenceStyleGuide =
      await getReferenceStyleContentFromUserMessage(
        settings?.academia?.referenceStyle, userMessage.content.toString()
      );

    const systemPrompt = getSystemPrompt(
      model.provider,
      settings?.instructions,
      settings?.advanced?.specialModes,
      settings?.academia?.referenceStyle,
      customReferenceStyleGuide
    )

    /** 
    console.log("*** SYSTEM PROMPT START *** \n")
    console.log(systemPrompt)
    console.log("\n *** SYSTEM PROMPT END ***")
    */

    const tools = model.capabilities.toolUsage ? {
      // calculate: calculate, // Must fix DB on conflict update and UI (tool getting first in message list)
      // browse: browse,
    } : undefined


  const reasoningEffort = chatTools.find(
    tool => typeof tool === 'object' && tool[ChatToolTypes.EFFORT]
  ) as Record<ChatToolTypes, string> | undefined;

  const reasoningEffortValue = reasoningEffort?.[ChatToolTypes.EFFORT] === 'mid' ? 'medium' : reasoningEffort?.[ChatToolTypes.EFFORT] ?? 'medium';

    return createDataStreamResponse({
      execute: async dataStream => {

        const result = streamText({
          ...parameters,
          model: customModel(model.apiIdentifier, model.provider, chatTools),
          system: systemPrompt,
          messages,
          providerOptions: {
            files: {
              selection: selectedKnowledgeBaseIds,
            },
          },
          experimental_transform: smoothStream({ chunking: 'word' }),
          experimental_generateMessageId: generateUUID,
          maxSteps: 4,
          maxRetries: 5,
          tools,
          onFinish: async ({ response, usage, reasoning, providerMetadata, request }) => {
            if (session.user?.id) {

              console.log("RESPONSE MESSAGES CONTENT", response.messages.map(message => message.content))

              try {
                const sanitizedResponseMessages = sanitizeResponseMessages({
                  messages: response.messages,
                });
                if (sanitizedResponseMessages.length === 0) return

                let cost: number = 0
                if (model.stats.isOpenRouter) {
                  cost = await getGenerationCost(response.id) // This is OpenRouter generation ID
                }

                // Save new assistant
                await saveMessages({
                  messages: sanitizedResponseMessages.map((message) => {

                    const messageId = retryMessageId || generateUUID();

                    if (message.role === 'assistant') {
                      dataStream.writeMessageAnnotation({
                        messageIdFromServer: messageId,
                      });
                    }

                    const searchGroundingValue = getValueFromProviderMetadata('groundingMetadata', providerMetadata)
                    const knowledgeBaseValue = getKnowledgeBaseNamesFromRequestBody(request.body || '')

                    const endTime = new Date()
                    const intervalTime = interval(startTime, endTime)
                    const duration = intervalToDuration(intervalTime)

                    // Only actually used tool if it was activated AND capable by the model
                    const usedSearch = chatTools.includes(ChatToolTypes.WEB_SEARCH) && model.capabilities.other.includes(ChatToolTypes.WEB_SEARCH)
                    const usedTurbo = chatTools.includes(ChatToolTypes.TURBO) && model.capabilities.other.includes(ChatToolTypes.TURBO)
                    const usedPrice = chatTools.includes(ChatToolTypes.PRICE) && model.capabilities.other.includes(ChatToolTypes.PRICE)

                    const extraData = {
                      usage,
                      model: {
                        value: { label: model.label, id: model.id }
                      },
                      knowledgeBases: {
                        value: knowledgeBaseValue
                      },
                      webSearch: {
                        value: !_.isEmpty(searchGroundingValue) ? searchGroundingValue : usedSearch ? {} : ''
                      },
                      chatTools: {
                        value: [usedTurbo && ChatToolTypes.TURBO, usedPrice && ChatToolTypes.PRICE].filter(e => e !== false) as ChatTool[]
                      },
                      timeToRespond: {
                        value: formatDuration(duration)
                      },
                      settings: {
                        value: JSON.stringify(settings)
                      },
                      cost: {
                        value: cost
                      }
                    }

                    // Append directly to stream (for UI)
                    dataStream.writeData({
                      ...extraData
                    });

                    return {
                      id: messageId,
                      chatId: id,
                      role: message.role,
                      content: message.content,
                      parts: message.parts ?? [],
                      createdAt: new Date(),
                      data: extraData // Add to persistant storage (DB)
                    };
                  }),
                })

              } catch (error) {
                console.error('Failed to save chat: ', error);
                throw error
              }
            }
          }
        });

        /** 
        for await (const part of result.fullStream)
          switch (part.type) {
            case 'error': {
              const error = part.error;
              console.log("Streaming error part: ", error)
              break;
            }
          }
          */

        result.mergeIntoDataStream(dataStream, {
          sendReasoning: true,
          sendSources: true,
          sendUsage: false,
        });

      },
      onError: error => {
        console.error("Streaming error: ", error)
        // Error messages are masked by default for security reasons.
        // If you want to expose the error message to the client, you can do so here:
        return error instanceof Error ? error.message : String(error);
      },
    });

  } catch (error) {

    console.error("Failed generating response: ", error)
    return new Response('Failed to generate response', { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return new Response('Not Found', { status: 404 });
  }

  const session = await auth();

  if (!session || !session.user) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const chat = await getChatById({ id });

    if (chat.userId !== session.user.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    await deleteChatById({ id });

    return new Response('Chat deleted', { status: 200 });
  } catch (error) {
    return new Response('An error occurred while processing your request', {
      status: 500,
    });
  }
}

export async function PUT(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const updatedChat: Partial<Chat> = await request.json(); // Assuming the new title is sent in the request body

  if (!id || !updatedChat) {
    return new Response('Not Found', { status: 404 });
  }

  const session = await auth();

  if (!session || !session.user) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const chat = await getChatById({ id });

    if (chat.userId !== session.user.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    await updateChatById({ id, updatedChat });

    return new Response('Chat title updated', { status: 200 });
  } catch (error) {
    return new Response('An error occurred while processing your request', {
      status: 500,
    });
  }
}