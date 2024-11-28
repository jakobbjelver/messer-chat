import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';

import { experimental_wrapLanguageModel as wrapLanguageModel } from 'ai';

import { customMiddleware } from './custom-middleware';
import { ModelProvider } from './models';

export const customModel = (apiIdentifier: string, modelProvider: ModelProvider) => {
  return wrapLanguageModel({
    model: modelProvider === ModelProvider.OPEN_AI ? 
    openai(apiIdentifier) 
    : google(apiIdentifier, {
      safetySettings: []
    }),
    middleware: customMiddleware,
  });
};
