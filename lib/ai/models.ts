export enum ModelProvider {
  GOOGLE = 'google',
  OPEN_AI = 'openai',
  X_AI = 'xai',
  DEEP_SEEK = 'deepseek',
  GROQ = 'groq'
}

export interface Model {
  id: string;
  label: string;
  apiIdentifier: string;
  provider: ModelProvider;
  description: string;
  context_window_tokens: number;
}

export const models: Array<Model> = [
  {
    id: 'gpt-4o-mini',
    label: 'GPT-4o mini',
    apiIdentifier: 'gpt-4o-mini',
    provider: ModelProvider.OPEN_AI,
    description: 'Compact GPT-4o for efficient text generation.',
    context_window_tokens: 128000
  },
  {
    id: 'gpt-4o',
    label: 'GPT-4o',
    apiIdentifier: 'gpt-4o',
    provider: ModelProvider.OPEN_AI,
    description: 'Advanced model for high-quality language tasks.',
    context_window_tokens: 128000
  },
  {
    id: 'o1-mini',
    label: 'OpenAI o1 mini',
    apiIdentifier: 'o1-mini',
    provider: ModelProvider.OPEN_AI,
    description: 'Lightweight model for fast responses.',
    context_window_tokens: 128000
  },
  {
    id: 'gemini-1.5-pro-latest',
    label: 'Gemini 1.5 Pro',
    apiIdentifier: 'gemini-1.5-pro-latest',
    provider: ModelProvider.GOOGLE,
    description: 'Powerful model for professional use.',
    context_window_tokens: 2097152
  },
  {
    id: 'gemini-1.5-flash-latest',
    label: 'Gemini 1.5 Flash',
    apiIdentifier: 'gemini-1.5-flash-latest',
    provider: ModelProvider.GOOGLE,
    description: 'Speed-optimized for real-time applications.',
    context_window_tokens: 1048576
  },
  {
    id: 'gemini-2.0-flash-exp',
    label: 'Gemini 2.0 Flash',
    apiIdentifier: 'gemini-2.0-flash-exp',
    provider: ModelProvider.GOOGLE,
    description: 'Experimental preview, fast and high-quality.',
    context_window_tokens: 1048576
  },
  {
    id: 'grok-2-latest',
    label: 'xAI Grok 2',
    apiIdentifier: 'grok-2-latest',
    provider: ModelProvider.X_AI,
    description: 'Flagship, professional and high-quality.',
    context_window_tokens: 131072
  },
  {
    id: 'grok-beta',
    label: 'xAI Grok Beta',
    apiIdentifier: 'grok-beta',
    provider: ModelProvider.X_AI,
    description: 'Beta version, most recent model.',
    context_window_tokens: 131072
  },
  {
    id: 'deepseek-reasoner',
    label: 'Deepseek Reasoner',
    apiIdentifier: 'deepseek-reasoner',
    provider: ModelProvider.DEEP_SEEK,
    description: 'Strong reasoning, with chain of thought.',
    context_window_tokens: 64000
  },
  {
    id: 'deepseek-chat',
    label: 'Deepseek Chat',
    apiIdentifier: 'deepseek-chat',
    provider: ModelProvider.DEEP_SEEK,
    description: 'Fast and intelligent model for chatting.',
    context_window_tokens: 64000
  },
  {
    id: 'deepseek-r1-distill-llama-70b',
    label: 'Groq Reasoner',
    apiIdentifier: 'deepseek-r1-distill-llama-70b',
    provider: ModelProvider.GROQ,
    description: 'Faster reasoning in a distilled model.',
    context_window_tokens: 128000
  },
] as const;

export const DEFAULT_MODEL_NAME: string = 'gemini-2.0-flash-exp';
export const DEFAULT_EMBEDDING_NAME: string = 'text-embedding-004';