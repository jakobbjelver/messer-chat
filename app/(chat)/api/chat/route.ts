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
  parseSettings,
  sanitizeResponseMessages,
  filterParamsByModel,
} from '@/lib/utils';

import { generateTitleFromMessages, getReferenceStyleContentFromUserMessage, getSettings } from '../../actions';
import { BingClient } from '@agentic/bing'
import { WikipediaClient } from '@agentic/wikipedia'
import axios from 'axios';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import _ from 'lodash'
import { Chat } from '@/lib/db/schema';
import { ChatTool, ChatToolTypes, AdvancedParams } from '@/types';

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

    const isVoiceMessage = Boolean(request.headers.get("isVoiceMessage"))

    // Regular retry (no changes applied), used to replace/upsert the last ASSISTANT message (it did save), should not save the last user message (it is already saved)
    const retryMessageId = request.headers.get('retryMessageId') !== 'null' ? request.headers.get('retryMessageId') : null;

    // Regular retry, used to replace/upsert the last USER and ASSISTANT message (it did save)
    const regenerateUserMessageId = request.headers.get('regenerateUserMessageId') !== 'null' ? request.headers.get('regenerateUserMessageId') : null;
    const regenerateAssistantMessageId = request.headers.get('regenerateAssistantMessageId') !== 'null' ? request.headers.get('regenerateAssistantMessageId') : null;

    // Error retry, should not replace the last assistant message (it did not save) NOR save the last user message (it is already saved)
    const isErrorRetry = request.headers.get('retryMessageId') === 'null'

    if (!session || !session.user || !session.user.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    const model = models.find((model) => model.id === modelId);

    if (!model) {
      return new Response('Model not found', { status: 404 });
    }

    const userMessage = getMostRecentUserMessage(messages);

    if (!userMessage) {
      return new Response('No user message found', { status: 400 });
    }

    const settingsPromise = getSettings()
    const chatPromise = getChatById({ id }); // Needed for checking if first message/new chat below?

    const [settings, chat] = await Promise.all([settingsPromise, chatPromise])

    const isIncognitoMode = settings?.advanced?.specialModes?.isIncognito

    // First time or every 3 system messages
    if ((!chat || (messages.length + 1) % 6 === 0) && !isIncognitoMode) {
      const title = await generateTitleFromMessages({ messages: messages });
      await saveChat({ id, userId: session.user.id, title }); // Upsert query that also works for updates
    }

    const latestFileAttachments = messages.at(-1)?.experimental_attachments?.map((attachment: any) => {
      return {
        ...attachment,
      };
    });

    // Do not save last user message if it is a retry (otherwise 2 user messages in a row)
    (!retryMessageId && !isErrorRetry || regenerateUserMessageId) && !isIncognitoMode && await saveMessages({
      messages: [
        {
          ...userMessage,
          id: regenerateUserMessageId || generateUUID(),
          createdAt: new Date(),
          chatId: id,
          parts: [{ type: "text", text: userMessage.content }],
          data: {
            fileAttachments: {
              value: latestFileAttachments || ''
            },
            isVoiceMessage: {
              value: isVoiceMessage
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

    const parsedSettings = JSON.stringify(parseSettings(settings))

    return createDataStreamResponse({
      execute: async dataStream => {

        const result = streamText({
          ...filterParamsByModel(parameters as AdvancedParams, model),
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
          maxSteps: 5, // enable multi-step calls
          experimental_continueSteps: true,
          maxRetries: 3,
          tools,
          abortSignal: AbortSignal.timeout(59000), // 59 seconds
          onFinish: async ({ response, usage, providerMetadata, request, finishReason }) => {
            if (session.user?.id && !isIncognitoMode) {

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

                    const messageId = regenerateAssistantMessageId || retryMessageId || generateUUID();

                    // Probably not needed anymore
                    if (message.role === 'assistant') {
                      dataStream.writeMessageAnnotation({
                        messageIdFromServer: messageId,
                      });
                    }

                    const searchGroundingValue = getValueFromProviderMetadata('groundingMetadata', providerMetadata)
                    const knowledgeBaseValue = getKnowledgeBaseNamesFromRequestBody(request.body || '')

                    const endTime = new Date()
                    const timeToRespond = endTime.getTime() - startTime.getTime()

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
                        value: timeToRespond
                      },
                      settings: {
                        value: parsedSettings
                      },
                      cost: {
                        value: cost
                      },
                      finishReason: {
                        value: finishReason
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