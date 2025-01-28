import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import {  experimental_wrapLanguageModel as wrapLanguageModel } from 'ai';
import { xai } from '@ai-sdk/xai';
import { deepseek } from '@ai-sdk/deepseek';
import { groq } from '@ai-sdk/groq';
import { ragMiddleware } from './rag-middleware';
import { ModelProvider } from './models';

export const customModel = (apiIdentifier: string, modelProvider: ModelProvider) => {
  let model;

  switch (modelProvider) {
    case ModelProvider.OPEN_AI:
      model = openai(apiIdentifier);
      break;
    case ModelProvider.GOOGLE:
      model = google(apiIdentifier, {
        safetySettings: [],
        useSearchGrounding: true,
      });
      break;
    case ModelProvider.X_AI:
      model = xai(apiIdentifier);
      break;
    case ModelProvider.DEEP_SEEK:
      model = deepseek(apiIdentifier);
      break;
    case ModelProvider.GROQ:
      model = groq(apiIdentifier);
      break;
    default:
      model = openai(apiIdentifier); // Default to OpenAI if no match
  }

  return wrapLanguageModel({
    // @ts-ignore
    model,
    middleware: ragMiddleware,
  });
};