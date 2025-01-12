import { openai } from '@ai-sdk/openai';
import { google, GoogleGenerativeAIProviderSettings } from '@ai-sdk/google';

import { generateText, experimental_wrapLanguageModel as wrapLanguageModel } from 'ai';

import { ragMiddleware } from './rag-middleware';
import { ModelProvider } from './models';

export const customModel = (apiIdentifier: string, modelProvider: ModelProvider) => {
  return wrapLanguageModel({
    model: modelProvider === ModelProvider.OPEN_AI ? 
    openai(apiIdentifier) 
    : google(apiIdentifier, {
      safetySettings: [],
      useSearchGrounding: true,
    }),
    middleware: ragMiddleware,
  });
};
