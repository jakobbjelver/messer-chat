// Define your models here.

export enum ModelProvider {
  GOOGLE = 'google',
  OPEN_AI = 'openai'
}

export interface Model {
  id: string;
  label: string;
  apiIdentifier: string;
  provider: ModelProvider;
  description: string;
}

export const models: Array<Model> = [
  {
    id: 'gpt-4o-mini',
    label: 'GPT 4o mini',
    apiIdentifier: 'gpt-4o-mini',
    provider: ModelProvider.OPEN_AI,
    description: 'Small model for fast, lightweight tasks',
  },
  {
    id: 'gpt-4o',
    label: 'GPT 4o',
    apiIdentifier: 'gpt-4o',
    provider: ModelProvider.OPEN_AI,
    description: 'For complex, multi-step tasks',
  },
  {
    id: 'o1-mini',
    label: 'OpenAI o1-mini',
    apiIdentifier: 'o1-mini',
    provider: ModelProvider.OPEN_AI,
    description: 'Advanced, fast problem-solving reasoning',
  },
  {
    id: 'gemini-1.5-pro-latest',
    label: 'Gemini 1.5 Pro',
    apiIdentifier: 'gemini-1.5-pro-latest',
    provider: ModelProvider.GOOGLE,
    description: 'General performance, wide range of tasks',
  },
] as const;

export const DEFAULT_MODEL_NAME: string = 'gpt-4o-mini';
