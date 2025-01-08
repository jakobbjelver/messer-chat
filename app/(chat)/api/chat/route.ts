import {
  ChatRequestOptions,
  LanguageModel,
  LanguageModelResponseMetadata,
  type Message,
  StreamData,
  convertToCoreMessages,
  streamObject,
  streamText,
  tool,
} from 'ai';
import { z } from 'zod';
import * as mathjs from 'mathjs';

import { auth } from '@/app/(auth)/auth';
import { customModel } from '@/lib/ai';
import { models } from '@/lib/ai/models';
import { systemPrompt } from '@/lib/ai/prompts';
import {
  adminProtect,
  deleteChatById,
  getChatById,
  saveChat,
  saveMessages,
  updateChatTitleById,
} from '@/lib/db/queries';
import {
  generateUUID,
  getKnowledgeBasesFromProviderMetadata,
  getMostRecentUserMessage,
  sanitizeResponseMessages,
} from '@/lib/utils';

import { generateTitleFromUserMessage } from '../../actions';
import { createAISDKTools } from '@agentic/ai-sdk'
import { BingClient } from '@agentic/bing'
import axios from 'axios';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';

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

const search = new BingClient()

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

    if (!userMessage) {
      return new Response('No user message found', { status: 400 });
    }

    const chat = await getChatById({ id });

    if (!chat) {
      const title = await generateTitleFromUserMessage({ message: userMessage });
      await saveChat({ id, userId: session.user.id, title });
    }

    // Do not save last user message if it is a retry (otherwise 2 user messages in a row),
    !retryMessageId && await saveMessages({
      messages: [
        { ...userMessage, id: generateUUID(), createdAt: new Date(), chatId: id, data: null },
      ],
    });

    const streamingData = new StreamData();

    const result = await streamText({
      model: customModel(model.apiIdentifier, model.provider),
      system: systemPrompt,
      messages: coreMessages,
      experimental_providerMetadata: {
        files: {
          selection: selectedKnowledgeBaseIds,
        },
      },
      maxSteps: 4,
      tools: {
        calculate: calculate,
        browse: browse,
        ...createAISDKTools(search)
      },
      onFinish: async ({ response, usage, }) => {

        streamingData.append({
          usage
        });

        if (session.user?.id) {
          try {
            const responseMessagesWithoutIncompleteToolCalls =
              sanitizeResponseMessages(response.messages);

            if (responseMessagesWithoutIncompleteToolCalls.length === 0) return

            console.log("onFinish response: ", response)

            // Save new assistant
            await saveMessages({
              messages: responseMessagesWithoutIncompleteToolCalls.map((message) => {
                const messageId = retryMessageId && retryMessageId !== 'null' ? retryMessageId : generateUUID();

                if (message.role === 'assistant') {
                  streamingData.appendMessageAnnotation({
                    messageIdFromServer: messageId,
                  });
                }

                return {
                  id: messageId,
                  chatId: id,
                  role: message.role,
                  content: message.content,
                  createdAt: new Date(),
                  data: {
                    usage,
                    model: {
                      value: model.label
                    },
                    knowledgeBases: {
                      value: getKnowledgeBasesFromProviderMetadata(message.experimental_providerMetadata) || ''
                    }
                  }
                };
              }),
            })

          } catch (error) {
            console.error('Failed to save chat: ', error);
            throw error
          }
        }

        streamingData.close();
      },
      experimental_telemetry: {
        isEnabled: true,
        functionId: 'stream-text',
      },
    });

    return result.toDataStreamResponse({
      data: streamingData,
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
  const { title } = await request.json(); // Assuming the new title is sent in the request body

  if (!id || !title) {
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

    await updateChatTitleById({ id, title });

    return new Response('Chat title updated', { status: 200 });
  } catch (error) {
    return new Response('An error occurred while processing your request', {
      status: 500,
    });
  }
}