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
    label: 'GPT-4o mini',
    apiIdentifier: 'gpt-4o-mini',
    provider: ModelProvider.OPEN_AI,
    description: 'Compact GPT-4o for efficient text generation.',
  },
  {
    id: 'gpt-4o',
    label: 'GPT-4o',
    apiIdentifier: 'gpt-4o',
    provider: ModelProvider.OPEN_AI,
    description: 'Advanced model for high-quality language tasks.',
  },
  {
    id: 'o1-mini',
    label: 'OpenAI o1 mini',
    apiIdentifier: 'o1-mini',
    provider: ModelProvider.OPEN_AI,
    description: 'Lightweight model for fast responses.',
  },
  {
    id: 'gemini-1.5-pro-latest',
    label: 'Gemini 1.5 Pro',
    apiIdentifier: 'gemini-1.5-pro-latest',
    provider: ModelProvider.GOOGLE,
    description: 'Powerful model for professional use.',
  },
  {
    id: 'gemini-1.5-flash-latest',
    label: 'Gemini 1.5 Flash',
    apiIdentifier: 'gemini-1.5-flash-latest',
    provider: ModelProvider.GOOGLE,
    description: 'Speed-optimized for real-time applications.',
  },
] as const;

export const DEFAULT_MODEL_NAME: string = 'gpt-4o-mini';