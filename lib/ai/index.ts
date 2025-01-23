import { openai } from '@ai-sdk/openai';
import { google, GoogleGenerativeAIProviderSettings } from '@ai-sdk/google';

import { experimental_wrapLanguageModel as wrapLanguageModel } from 'ai';
import { xai } from '@ai-sdk/xai';

import { ragMiddleware } from './rag-middleware';
import { ModelProvider } from './models';

export const customModel = (apiIdentifier: string, modelProvider: ModelProvider) => {
  return wrapLanguageModel({
    model: modelProvider === ModelProvider.OPEN_AI ?
      openai(apiIdentifier)
      : modelProvider === ModelProvider.GOOGLE ? google(apiIdentifier, {
        safetySettings: [],
        useSearchGrounding: true,
      }) : modelProvider === ModelProvider.X_AI ?
        xai(apiIdentifier)
        : openai(apiIdentifier),
    middleware: ragMiddleware,
  });
};
