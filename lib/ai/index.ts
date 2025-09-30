import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { extractReasoningMiddleware, wrapLanguageModel } from 'ai';
import { xai } from '@ai-sdk/xai';
import { deepseek } from '@ai-sdk/deepseek';
import { groq } from '@ai-sdk/groq';
import { ragMiddleware } from './rag-middleware';
import { ModelProvider } from './models';
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { webSearchPrompt } from './prompts';
import { ChatTool, ChatToolTypes } from '@/types';
import { createParameterMiddleware } from 'ai';

export const customModel = (apiIdentifier: string, modelProvider: ModelProvider, chatTools?: ChatTool[]) => {
  let model;

  const useSearch = chatTools?.includes(ChatToolTypes.WEB_SEARCH)
  const useTurbo = chatTools?.includes(ChatToolTypes.TURBO)
  const usePrice = chatTools?.includes(ChatToolTypes.PRICE)
  const reasoningEffort = chatTools?.find(
    tool => typeof tool === 'object' && tool[ChatToolTypes.EFFORT]
  ) as Record<ChatToolTypes, string> | undefined;
  const reasoningEffortValue = reasoningEffort?.[ChatToolTypes.EFFORT] === 'mid' ? 'medium' : reasoningEffort?.[ChatToolTypes.EFFORT] ?? 'medium';

  let modelSlug = '';

  if (useTurbo) {
    if (modelProvider === ModelProvider.X_AI) {
      modelSlug = '-fast';
    } else {
      modelSlug = ':nitro';
    }
  } else if (usePrice) {
    if (modelProvider === ModelProvider.X_AI) {
      modelSlug = '';
    } else {
      modelSlug = ':floor';
    }
  }
  const searchPlugin = useSearch ?
    {
      id: "web",
      max_results: 5, // Defaults to 5 // TODO: Make customizable
      search_prompt: webSearchPrompt
    } : undefined

  const openrouter = createOpenRouter({
    extraBody: {
      plugins: [searchPlugin].filter(p => p !== undefined),
      includeReasoning: true,
      reasoning: {
        effort: reasoningEffortValue,
      },
    }
  })

  switch (modelProvider) {
    case ModelProvider.OPEN_AI:
      model = openrouter('openai/' + apiIdentifier + modelSlug);
      break;
    case ModelProvider.GOOGLE:
      model = google(apiIdentifier, {
        safetySettings: [],
        useSearchGrounding: !!useSearch,
      });
      break;
    case ModelProvider.X_AI:
      model = xai(apiIdentifier + modelSlug);
      break;
    case ModelProvider.GROQ:
      model = groq(apiIdentifier);
      break;
    case ModelProvider.DEEP_SEEK:
      model = openrouter('deepseek/' + apiIdentifier + modelSlug);
      break;
    case ModelProvider.QWEN:
      model = openrouter('qwen/' + apiIdentifier + modelSlug);
      break;
    case ModelProvider.ANTHROPIC:
      model = openrouter('anthropic/' + apiIdentifier + modelSlug);
      break;
    case ModelProvider.PERPLEXITY:
      model = openrouter('perplexity/' + apiIdentifier + modelSlug);
      break;
    default:
      model = google(apiIdentifier, {
        safetySettings: [],
        useSearchGrounding: !!useSearch,
      });
  }

    const removePresencePenalty = createParameterMiddleware((params, { model }) => {
    // grok-4 shouldn’t get presencePenalty
    if (model.id.startsWith('grok')) {
      const { presencePenalty, ...rest } = params;
      return rest;
    }
    return params;
  });

  return wrapLanguageModel({
    model,
    middleware: [ragMiddleware, removePresencePenalty, extractReasoningMiddleware({ tagName: 'think' })],
  });
};