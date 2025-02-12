import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { wrapLanguageModel } from 'ai';
import { xai } from '@ai-sdk/xai';
import { deepseek } from '@ai-sdk/deepseek';
import { groq } from '@ai-sdk/groq';
import { ragMiddleware } from './rag-middleware';
import { ModelProvider } from './models';
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { webSearchPrompt } from './prompts';

export const customModel = (apiIdentifier: string, modelProvider: ModelProvider, useSearch?: boolean) => {
  let model;

  const searchPlugin = useSearch ?
    {
      "id": "web",
      "max_results": 5, // Defaults to 5
      "search_prompt": webSearchPrompt
    } : undefined

  const openrouter = createOpenRouter({
    extraBody: {
      "plugins": [searchPlugin].filter(p => p !== undefined),
    }
  })

  switch (modelProvider) {
    case ModelProvider.OPEN_AI:
      model = openrouter('openai/' + apiIdentifier);
      break;
    case ModelProvider.GOOGLE:
      model = google(apiIdentifier, {
        safetySettings: [],
        useSearchGrounding: !!useSearch,
      });
      break;
    case ModelProvider.X_AI:
      model = xai(apiIdentifier);
      break;
    case ModelProvider.GROQ:
      model = groq(apiIdentifier);
      break;
    case ModelProvider.DEEP_SEEK:
      model = openrouter('deepseek/' + apiIdentifier);
      break;
    case ModelProvider.QWEN:
      model = openrouter('qwen/' + apiIdentifier);
      break;
    default:
      model = google(apiIdentifier, {
        safetySettings: [],
        useSearchGrounding: !!useSearch,
      });
  }

  return wrapLanguageModel({
    model,
    middleware: ragMiddleware,
  });
};