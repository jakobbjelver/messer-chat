import {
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
import { models } from '@/lib/ai/models';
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
  getKnowledgeBaseNamesFromRequestBody,
  getMostRecentUserMessage,
  getValueFromProviderMetadata,
  sanitizeResponseMessages,
} from '@/lib/utils';

import { generateTitleFromUserMessage, getReferenceStyleContentFromUserMessage, getSettings } from '../../actions';
import { createAISDKTools } from '@agentic/ai-sdk'
import { BingClient } from '@agentic/bing'
import { WikipediaClient } from '@agentic/wikipedia'
import axios from 'axios';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import _ from 'lodash'
import { Chat } from '@/lib/db/schema';
import { formatDuration, interval, intervalToDuration } from 'date-fns';
import { SettingsReferenceStyles } from '@/types';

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

  console.time('POST request')

  console.time("Request processing");

  const startTime = new Date()

  const {
    id,
    messages,
    modelId,
    selectedKnowledgeBaseIds,
  }: {
    id: string;
    messages: Array<Message>;
    modelId: string;
    selectedKnowledgeBaseIds: string[] | [];
  } = await request.json()
    .catch((error) => {
      console.log("Failed parsing request body: ", error)
      return new Response('Not allowed', { status: 405 });
    })

  try {


    const session = await auth();

    const retryMessageId = request.headers.get('retryMessageId');

    if (!session || !session.user || !session.user.id) {
      return new Response('Unauthorized', { status: 401 });
    }

    const model = models.find((model) => model.id === modelId);

    if (!model) {
      return new Response('Model not found', { status: 404 });
    }

    const coreMessages = convertToCoreMessages(messages);
    const userMessage = getMostRecentUserMessage(coreMessages);

    const latestFileAttachments = messages.at(-1)?.experimental_attachments?.map(attachment => {
      return {
        ...attachment,
        url: '' // No need to have all data, will make it slow
      };
    });

    if (!userMessage) {
      return new Response('No user message found', { status: 400 });
    }

    console.timeEnd("Request processing");

    console.time("Database operations");

    const settingsPromise = getSettings()
    const chatPromise = getChatById({ id }); // Needed for checking if first message/new chat below?

    const [settings, chat] = await Promise.all([settingsPromise, chatPromise])

    // First time or every 3 system messages
    if (!chat || (messages.length + 1) % 6 === 0) {
      console.time("Chat title generation");
      const title = await generateTitleFromUserMessage({ message: userMessage });
      console.timeEnd("Chat title generation");
      await saveChat({ id, userId: session.user.id, title }); // Upsert query that also works for updates
    }

    // Do not save last user message if it is an retry (otherwise 2 user messages in a row)
    // This will affect all types of retry (default and error) since retryMessageId is "null" (string) if error
    !retryMessageId && await saveMessages({
      messages: [
        {
          ...userMessage,
          id: generateUUID(),
          createdAt: new Date(),
          chatId: id,
          data: {
            fileAttachments: {
              value: latestFileAttachments || ''
            }
          }
        },
      ],
    });

    console.timeEnd("Database operations");

    console.time("Stream processing");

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

    console.log("*** SYSTEM PROMPT START *** \n")
    console.log(systemPrompt)
    console.log("\n *** SYSTEM PROMPT END ***")
    const tools = model.capabilities.toolUsage ? {
      calculate: calculate,
      browse: browse,
      ...createAISDKTools(bing, /** wikipedia */)
    } : undefined

    // immediately start streaming (solves RAG issues with status, etc.)
    return createDataStreamResponse({
      execute: async dataStream => {

        const result = streamText({
          ...parameters,
          model: customModel(model.apiIdentifier, model.provider),
          system: systemPrompt,
          messages: coreMessages,
          experimental_providerMetadata: {
            files: {
              selection: selectedKnowledgeBaseIds,
            },
          },
          experimental_transform: smoothStream({ chunking: 'word' }),
          maxSteps: 4,
          maxRetries: 5,
          tools,
          onFinish: async ({ response, usage, experimental_providerMetadata, request }) => {

            console.timeEnd("Stream processing");

            if (session.user?.id) {
              try {
                const responseMessagesWithoutIncompleteToolCalls =
                  sanitizeResponseMessages(response.messages);

                if (responseMessagesWithoutIncompleteToolCalls.length === 0) return

                // Save new assistant
                await saveMessages({
                  messages: responseMessagesWithoutIncompleteToolCalls.map((message) => {
                    const messageId = retryMessageId && retryMessageId !== 'null' ? retryMessageId : generateUUID();

                    if (message.role === 'assistant') {
                      dataStream.writeMessageAnnotation({
                        messageIdFromServer: messageId,
                      });
                    }

                    const searchGroundingValue = getValueFromProviderMetadata('groundingMetadata', experimental_providerMetadata)
                    const knowledgeBaseValue = getKnowledgeBaseNamesFromRequestBody(request.body || '')

                    const endTime = new Date()
                    const intervalTime = interval(startTime, endTime)
                    const duration = intervalToDuration(intervalTime)

                    const extraData = {
                      usage,
                      model: {
                        value: model.label
                      },
                      knowledgeBases: {
                        value: knowledgeBaseValue
                      },
                      searchGrounding: {
                        value: !_.isEmpty(searchGroundingValue) ? searchGroundingValue : undefined
                      },
                      timeToRespond: {
                        value: formatDuration(duration)
                      },
                      settings: {
                        value: JSON.stringify(settings)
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
          sendReasoning: true
        });

      },
      onError: error => {
        console.log("Streaming error: ", error)
        // Error messages are masked by default for security reasons.
        // If you want to expose the error message to the client, you can do so here:
        return error instanceof Error ? error.message : String(error);
      },
    });

  } catch (error) {

    console.error("Failed generating response: ", error)
    return new Response('Failed to generate response', { status: 500 });
  } finally {
    console.timeEnd("POST request");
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