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
  pricing: number | null; // USD per 1M tokens
  longDescription: string | null;
  isOpenSource: boolean | null;
  isExperimental: boolean | null;
  throughput: number | null; // tokens per second
  latency: number | null; // seconds to first chunk
  benchmarks: {
    knowledge: number[] | null; // MMLU
    code: number[] | null; // HumanEval
    math: number[] | null; // MATH-500
    science: number[] | null; // GPQA Diamond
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
      pricing: 0.26,
      longDescription: "GPT-4o mini is a smaller, more efficient version of the GPT-4o model, designed for speed and affordability, it is intended for a range of tasks where high performance is needed but resources are limited.",
      isOpenSource: false,
      isExperimental: false,
      throughput: 167,
      latency: 0.38,
      benchmarks: {
        knowledge: [85],
        code: [88],
        math: [79],
        science: [43]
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
      pricing: 4.38,
      longDescription: "GPT-4o is OpenAI's flagship model, known for its advanced capabilities in text, image and audio processing. It excels in complex reasoning and creative tasks.",
      isOpenSource: false,
      isExperimental: false,
      throughput: 118,
      latency: 0.37,
      benchmarks: {
        knowledge: [86],
        code: [93],
        math: [79],
        science: [39]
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
    id: 'o3-mini',
    label: 'OpenAI o3-mini',
    apiIdentifier: 'o3-mini',
    provider: ModelProvider.OPEN_AI,
    shortDescription: 'State of the art speed optimization and intelligence.',
    isAvailable: true,
    stats: {
      context_window_tokens: 200000,
      size: null,
      pricing: 1.93, 
      throughput: 184, 
      latency: 10.76,
      longDescription: "The o3-mini is the flagship model designed by OpenAI for tasks that require a balance of speed and accuracy, making it suitable for real-time applications and high throughput scenarios.",
      isOpenSource: false,
      isExperimental: false,
      benchmarks: {
        knowledge: [92],
        code: [97],
        math: [95],
        science: [76] // Medium effort
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: true,
      toolStreaming: true,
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
      pricing: 0,
      throughput: 63,
      latency: 0.76,
      longDescription: "Gemini 1.5 Pro is designed for complex tasks and handling large amounts of data. It is excellent for research and creative projects. With 1 million context window, it’s great for processing long documents.",
      isOpenSource: false,
      isExperimental: false,
      benchmarks: {
        knowledge: [86],
        code: [88],
        math: [88],
        science: [59]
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
      pricing: 0,
      throughput: 168.7,
      latency: 0.46,
      longDescription: "Gemini 2.0 Flash is an experimental model focused on pushing the boundaries of efficiency and speed. It is designed for rapid development cycles and real-time applications.",
      isOpenSource: false,
      isExperimental: true,
      benchmarks: {
        knowledge: [87],
        code: [91],
        math: [90],
        science: [59]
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
      pricing: 6,
      throughput: null,
      latency: null,
      longDescription: "Grok-2 is designed with a focus on reasoning and access to up-to-date information, making it ideal for applications that require deep understanding and current data.",
      isOpenSource: false,
      isExperimental: false,
      benchmarks: {
        knowledge: [87],
        code: [88],
        math: [73],
        science: [56]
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
      pricing: 7.50,
      throughput: 66.9,
      latency: 0.35,
      longDescription: "Grok beta is an early version of the Grok model, providing a balance of capabilities suitable for a wide array of tasks and user feedback.",
      isOpenSource: false,
      isExperimental: true,
      benchmarks: {
        knowledge: [85],
        code: [87],
        math: [72],
        science: [43]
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
      pricing: 0.96,
      throughput: 63,
      latency: 25.03,
      longDescription: "Deepseek Reasoner is tailored for complex reasoning and problem-solving, it is well-suited for tasks requiring deep analysis and logical inference.",
      isOpenSource: true,
      isExperimental: false,
      benchmarks: {
        knowledge: [91],
        code: [98],
        math: [97],
        science: [70]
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
      pricing: 0.48,
      throughput: 50,
      latency: 1.08,
      longDescription: "Deepseek Chat is designed for interactive conversations and coding tasks, providing smooth conversational experiences and effective code generation.",
      isOpenSource: true,
      isExperimental: false,
      benchmarks: {
        knowledge: [87],
        code: [92],
        math: [85],
        science: [53]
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
      pricing: 0.79, // Self-calculated, 70/30
      throughput: 275,
      latency: null,
      longDescription: "This distilled model based on Deepseek Reasoner and Meta Llama is designed to run on Groq's LPU, known for fast inference speeds, and is best for applications needing fast performance with complex reasoning",
      isOpenSource: true,
      isExperimental: false,
      benchmarks: {
        knowledge: [88],
        code: null,
        math: [94],
        science: [65]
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