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
  shortDescription: string;
  isAvailable: boolean;
  stats: ModelStats;
  capabilities: ModelCapabilities;
}

export interface ModelCapabilities {
  imageInput: boolean;
  objectGeneration: boolean;
  toolUsage: boolean;
  toolStreaming: boolean;
  other: string[];
}

export interface ModelStats {
  context_window_tokens: number; // thousand tokens
  size: number | null; // billion parameters
  pricing: { // USD per 1M tokens
    input: number | null;
    output: number | null;
    blended: number | null; // 1:3 (user:assistant)
  },
  longDescription: string | null;
  isOpenSource: boolean | null;
  isExperimental: boolean | null;
  throughput: number | null; // tokens per second
  latency: number | null; // seconds to first chunk
  benchmarks: { // LiveBench
    global: number | null;
    reason: number | null; // Reasoning
    code: number | null; // Coding
    math: number | null; // Mathematics
    science: number | null; // Data analysis
    language: number | null; // Language
    instruction: number | null; // IF
  },
}

export const models: Array<Model> = [
  {
    id: 'gpt-4o-mini',
    label: 'GPT-4o mini',
    apiIdentifier: 'gpt-4o-mini',
    provider: ModelProvider.OPEN_AI,
    shortDescription: 'Fast, versatile, and cost effective.',
    isAvailable: true,
    stats: {
      context_window_tokens: 128000,
      size: null,
      pricing: {
        input: 0.15,
        output: 0.60,
        blended: 0.4875
      },
      longDescription: "GPT-4o mini is a smaller, more efficient version of the GPT-4o model, designed for speed and affordability, it is intended for a range of tasks where high performance is needed but resources are limited.",
      isOpenSource: false,
      isExperimental: false,
      throughput: 167,
      latency: 0.38,
      benchmarks: {
        global: 41.26,
        reason: 32.75,
        code: 43.15,
        math: 36.31,
        science: 49.96,
        language: 28.61,
        instruction: 56.80
      }
    },
    capabilities: {
      imageInput: true,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: [],
    }
  },
  {
    id: 'gpt-4o',
    label: 'GPT-4o',
    apiIdentifier: 'gpt-4o',
    provider: ModelProvider.OPEN_AI,
    shortDescription: 'Top-tier multimodal model for diverse tasks.',
    isAvailable: true,
    stats: {
      context_window_tokens: 128000,
      size: null,
      pricing: {
        input: 2.50,
        output: 10.00,
        blended: 8.125
      },
      longDescription: "GPT-4o is OpenAI's flagship model, known for its advanced capabilities in text, image and audio processing. It excels in complex reasoning and creative tasks.",
      isOpenSource: false,
      isExperimental: false,
      throughput: 118,
      latency: 0.37,
      benchmarks: {
        global: 52.19,
        reason: 55.79,
        code: 46.01,
        math: 42.87,
        science: 56.15,
        language: 47.37,
        instruction: 64.94
      }
    },
    capabilities: {
      imageInput: true,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: [],
    }
  },
  {
    id: 'o1-mini',
    label: 'OpenAI o1-mini',
    apiIdentifier: 'o1-mini',
    provider: ModelProvider.OPEN_AI,
    shortDescription: 'Optimized for speed and efficiency.',
    isAvailable: true,
    stats: {
      context_window_tokens: 128000,
      size: null,
      pricing: {
        input: 1.10,
        output: 4.40,
        blended: 3.575
      },
      throughput: 155,
      latency: 12,
      longDescription: "The o1-mini model is designed by OpenAI for tasks that require a balance of speed and accuracy, making it suitable for real-time applications and high throughput scenarios.",
      isOpenSource: false,
      isExperimental: false,
      benchmarks: {
        global: 57.76,
        reason: 72.33,
        code: 48.05,
        math: 61.99,
        science: 57.92,
        language: 40.89,
        instruction: 65.40
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: [],
    }
  },
  {
    id: 'gemini-1.5-pro-latest',
    label: 'Gemini 1.5 Pro',
    apiIdentifier: 'gemini-1.5-pro-latest',
    provider: ModelProvider.GOOGLE,
    shortDescription: 'Large context, strong general performance.',
    isAvailable: true,
    stats: {
      context_window_tokens: 2097152,
      size: null,
      pricing: { // Free tier
        input: 0, // 1.25,
        output: 0, // 5.00,
        blended: 0, // 4.0625
      },
      throughput: 63,
      latency: 0.76,
      longDescription: "Gemini 1.5 Pro is designed for complex tasks and handling large amounts of data. It is excellent for research and creative projects. With 1 million context window, it’s great for processing long documents.",
      isOpenSource: false,
      isExperimental: false,
      benchmarks: {
        global: 54.33,
        reason: 49.08,
        code: 48.80,
        math: 59.07,
        science: 54.97,
        language: 43.29,
        instruction: 70.78
      }
    },
    capabilities: {
      imageInput: true,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: ["Search grounding", "PDF upload"],
    }
  },
  {
    id: 'gemini-2.0-flash-exp',
    label: 'Gemini 2.0 Flash',
    apiIdentifier: 'gemini-2.0-flash-exp',
    provider: ModelProvider.GOOGLE,
    shortDescription: 'Experimental, cutting-edge, fast and efficient.',
    isAvailable: true,
    stats: {
      context_window_tokens: 1048576,
      size: null,
      pricing: { // Free tier
        input: 0, //0.075,
        output: 0, // 0.30,
        blended: 0, // 0.23125
      },
      throughput: 168.7,
      latency: 0.46,
      longDescription: "Gemini 2.0 Flash is an experimental model focused on pushing the boundaries of efficiency and speed. It is designed for rapid development cycles and real-time applications.",
      isOpenSource: false,
      isExperimental: true,
      benchmarks: {
        global: 59.26,
        reason: 59.08,
        code: 54.36,
        math: 60.39,
        science: 61.67,
        language: 38.22,
        instruction: 81.86
      }
    },
    capabilities: {
      imageInput: true,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: ["Search grounding", "PDF upload"],
    }
  },
  {
    id: 'grok-2-latest',
    label: 'xAI Grok 2',
    apiIdentifier: 'grok-2-latest',
    provider: ModelProvider.X_AI,
    shortDescription: 'Strong reasoning with large knowledge.',
    isAvailable: true,
    stats: {
      context_window_tokens: 131072,
      size: null,
      pricing: {
        input: 2.00,
        output: 10.00,
        blended: 8.00
      },
      throughput: null,
      latency: null,
      longDescription: "Grok-2 is designed with a focus on reasoning and access to up-to-date information, making it ideal for applications that require deep understanding and current data.",
      isOpenSource: false,
      isExperimental: false,
      benchmarks: {
        global: 54.30,
        reason: 54.83,
        code: 46.44,
        math: 54.88,
        science: 54.45,
        language: 45.58,
        instruction: 69.63
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: [],
    }
  },
  {
    id: 'grok-beta',
    label: 'xAI Grok Beta',
    apiIdentifier: 'grok-beta',
    provider: ModelProvider.X_AI,
    shortDescription: 'Early access, good for general use.',
    isAvailable: true,
    stats: {
      context_window_tokens: 131072,
      size: null,
      pricing: {
        input: 5.00,
        output: 15.00,
        blended: 12.50
      },
      throughput: 66.9,
      latency: 0.35,
      longDescription: "Grok beta is an early version of the Grok model, providing a balance of capabilities suitable for a wide array of tasks and user feedback.",
      isOpenSource: false,
      isExperimental: true,
      benchmarks: {
        global: 49.18,
        reason: 37.00,
        code: 45.15,
        math: 45.84,
        science: 54.27,
        language: 43.16,
        instruction: 69.62
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: [],
    }
  },
  {
    id: 'deepseek-reasoner', // R1
    label: 'Deepseek Reasoner',
    apiIdentifier: 'deepseek-reasoner',
    provider: ModelProvider.DEEP_SEEK,
    shortDescription: 'Specialized for complex reasoning tasks.',
    isAvailable: false,
    stats: {
      context_window_tokens: 128000,
      size: 70,
      pricing: {
        input: 0.55,
        output: 2.19,
        blended: 1.7725
      },
      throughput: 63,
      latency: 25.03,
      longDescription: "Deepseek Reasoner is tailored for complex reasoning and problem-solving, it is well-suited for tasks requiring deep analysis and logical inference.",
      isOpenSource: true,
      isExperimental: false,
      benchmarks: {
        global: 71.57,
        reason: 83.17,
        code: 66.74,
        math: 80.71,
        science: 69.78,
        language: 48.53,
        instruction: 80.51
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: [],
    }
  },
  {
    id: 'deepseek-chat', // V3
    label: 'Deepseek Chat',
    apiIdentifier: 'deepseek-chat',
    provider: ModelProvider.DEEP_SEEK,
    shortDescription: 'Great for conversations and coding.',
    isAvailable: false,
    stats: {
      context_window_tokens: 128000,
      size: 70,
      pricing: {
        input: 0.14,
        output: 0.28,
        blended: 0.245
      },
      throughput: 50,
      latency: 1.08,
      longDescription: "Deepseek Chat is designed for interactive conversations and coding tasks, providing smooth conversational experiences and effective code generation.",
      isOpenSource: true,
      isExperimental: false,
      benchmarks: {
        global: 60.45,
        reason: 56.75,
        code: 61.77,
        math: 60.54,
        science: 60.94,
        language: 47.48,
        instruction: 75.25
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: [],
    }
  },
  {
    id: 'deepseek-r1-distill-llama-70b',
    label: 'Groq Reasoner',
    apiIdentifier: 'deepseek-r1-distill-llama-70b',
    provider: ModelProvider.GROQ,
    shortDescription: 'Fast inference and distilled model.',
    isAvailable: true,
    stats: {
      context_window_tokens: 131072,
      size: 70.6,
      pricing: {
        input: 0.59,
        output: 0.79,
        blended: 0.74
      },
      throughput: 275,
      latency: null,
      longDescription: "This distilled model based on Deepseek Reasoner and Meta Llama is designed to run on Groq's LPU, known for fast inference speeds, and is best for applications needing fast performance with complex reasoning",
      isOpenSource: true,
      isExperimental: false,
      benchmarks: {
        global: 49.66,
        reason: 67.58,
        code: 50.97,
        math: 58.11,
        science: 55.93,
        language: 23.81,
        instruction: 41.55
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Chain of thought'],
    }
  },
] as const;

export const DEFAULT_MODEL_NAME: string = 'gemini-2.0-flash-exp';
export const DEFAULT_MODEL_PROVIDER: ModelProvider = ModelProvider.GOOGLE;
export const DEFAULT_EMBEDDING_NAME: string = 'text-embedding-004';