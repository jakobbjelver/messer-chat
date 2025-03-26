import { ChatToolTypes } from "@/types";

export enum ModelProvider {
  GOOGLE = 'google',
  OPEN_AI = 'openai',
  X_AI = 'xai',
  DEEP_SEEK = 'deepseek',
  GROQ = 'groq',
  QWEN = 'qwen',
  ANTHROPIC = 'anthropic',
  PERPLEXITY = 'perplexity'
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
  isOpenRouter: boolean | null;
  throughput: number | null; // tokens per second
  latency: number | null; // seconds to first chunk
  benchmarks: { // LiveBench https://livebench.ai/#/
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
    shortDescription: 'Fast, versatile, & cost effective.',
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
      isOpenRouter: true,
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
      other: [ChatToolTypes.WEB_SEARCH],
    }
  },
  {
    id: 'o3-mini',
    label: 'OpenAI o3-mini',
    apiIdentifier: 'o3-mini',
    provider: ModelProvider.OPEN_AI,
    shortDescription: 'Optimized for speed & efficiency.',
    isAvailable: true,
    stats: {
      context_window_tokens: 200000,
      size: null,
      pricing: {
        input: 1.1,
        output: 4.4,
        blended: 3.575
      },
      throughput: 105,
      latency: 6,
      longDescription: "The o3-mini model is designed by OpenAI for tasks that require a balance of speed and accuracy, making it suitable for real-time applications and high throughput scenarios.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: 70.01,
        reason: 86.33,
        code: 65.38,
        math: 72.37,
        science: 66.56,
        language: 46.26,
        instruction: 83.16
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Reasoning', ChatToolTypes.EFFORT, ChatToolTypes.WEB_SEARCH], // only one provider
    }
  },
  {
    id: 'gpt-4.5-preview',
    label: 'OpenAI GPT-4.5 Preview',
    apiIdentifier: 'gpt-4.5-preview',
    provider: ModelProvider.OPEN_AI,
    shortDescription: 'Contextual coherence & nuanced conversations.',
    isAvailable: false,
    stats: {
      context_window_tokens: 128000,
      size: null,
      pricing: {
        input: 75,
        output: 150,
        blended: 131
      },
      throughput: 8.25,
      latency: 2.45,
      longDescription: "A research preview of OpenAI’s latest language model, building on previous iterations with improvements in world knowledge, contextual coherence, and the ability to follow user intent more effectively.",
      isOpenSource: false,
      isExperimental: true,
      isOpenRouter: true,
      benchmarks: {
        global: 68.95,
        reason: 71.08,
        code: 75.18,
        math: 69.33,
        science: 64.33,
        language: 61.45,
        instruction: 72.33
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Reasoning', ChatToolTypes.WEB_SEARCH], // only one provider
    }
  },  
  {
    id: 'o1',
    label: 'OpenAI o1',
    apiIdentifier: 'o1',
    provider: ModelProvider.OPEN_AI,
    shortDescription: 'Expert reasoning in scientific tasks.',
    isAvailable: true,
    stats: {
      context_window_tokens: 200000,
      size: null,
      pricing: {
        input: 15,
        output: 60,
        blended: 48.75
      },
      throughput: 39.12,
      latency: 11.24,
      longDescription: "The latest and strongest model family from OpenAI, o1 is designed to spend more time thinking before responding.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: 75.67	,
        reason: 91.58,
        code: 69.69,
        math: 80.32,
        science: 65.47,
        language: 65.39,
        instruction: 81.55
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Reasoning', ChatToolTypes.WEB_SEARCH], // only one provider
    }
  },
  {
    id: 'claude-3.7-sonnet',
    label: 'Claude 3.7 Sonnet',
    apiIdentifier: 'claude-3.7-sonnet:thinking',
    provider: ModelProvider.ANTHROPIC,
    shortDescription: 'Useful for advanced reasoning use cases.',
    isAvailable: true,
    stats: {
      context_window_tokens: 200000,
      size: null,
      pricing: {
        input: 3,
        output: 15,
        blended: 12
      },
      throughput: 60.27,
      latency: 1.26,
      longDescription: "Claude 3.7 Sonnet is an advanced large language model with improved reasoning, coding, and problem-solving capabilities.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: 76.10,
        reason: 87.83,
        code: 74.54,
        math: 79.00,
        science: 74.05,
        language: 59.93,
        instruction: 81.25
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Reasoning', "PDF upload", ChatToolTypes.WEB_SEARCH], 
    }
  },
  {
    id: 'sonar-reasoning-pro',
    label: 'Sonar Reasoning Pro',
    apiIdentifier: 'sonar-reasoning-pro',
    provider: ModelProvider.PERPLEXITY,
    shortDescription: 'Uncensored reasoning with research capabilities.',
    isAvailable: true,
    stats: {
      context_window_tokens: 127000,
      size: null,
      pricing: {
        input: 1,
        output: 5,
        blended: 3.66
      },
      throughput: 93.53,
      latency: 2.87,
      longDescription: "Sonar Reasoning Pro is a reasoning model provided by Perplexity based on DeepSeek R1. It allows for utilization of long chain of thought with built-in web search.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: null,
        reason: null,
        code: null,
        math: null,
        science: null,
        language: null,
        instruction: null
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Reasoning', 'Built-in web research'], // Only one provider
    }
  },
  {
    id: 'sonar-deep-research',
    label: 'Sonar Deep Research',
    apiIdentifier: 'sonar-deep-research',
    provider: ModelProvider.PERPLEXITY,
    shortDescription: 'Deep research & expert-level analysis.',
    isAvailable: true,
    stats: {
      context_window_tokens: 200000,
      size: null,
      pricing: {
        input: 2,
        output: 8,
        blended: 6.5
      },
      throughput: 59.64,
      latency: 17.5,
      longDescription: "Sonar Deep Research by Perplexity conducts comprehensive, expert-level research and synthesizes it into accessible, actionable reports.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: null,
        reason: null,
        code: null,
        math: null,
        science: null,
        language: null,
        instruction: null
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Built-in web research'], // Only one provider
    }
  },
  {
    id: 'gemini-2.5-pro-exp-03-25',
    label: 'Gemini 2.5 Pro',
    apiIdentifier: 'gemini-2.5-pro-exp-03-25',
    provider: ModelProvider.GOOGLE,
    shortDescription: 'Large context, best-in-class general performance.',
    isAvailable: true,
    stats: {
      context_window_tokens: 1000000,
      size: null,
      pricing: { // Free tier
        input: 0, // 1.25,
        output: 0, // 5.00,
        blended: 0, // 4.0625
      },
      throughput: 125.7,
      latency: 9.32,
      longDescription: "Gemini 2.5 Pro is an experimental model designed for complex tasks and handling large amounts of data. It is excellent for research and creative projects.",
      isOpenSource: false,
      isExperimental: true,
      isOpenRouter: false,
      benchmarks: {
        global: 82.35,
        reason: 89.75,
        code: 85.87,
        math: 90.20,
        science: 79.89,
        language: 67.82,
        instruction: 80.59
      }
    },
    capabilities: {
      imageInput: true,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: ["Web search", "PDF upload"],
    }
  },
  {
    id: 'gemini-2.0-flash',
    label: 'Gemini 2.0 Flash',
    apiIdentifier: 'gemini-2.0-flash',
    provider: ModelProvider.GOOGLE,
    shortDescription: 'Flagship, cutting-edge, fast & efficient.',
    isAvailable: true,
    stats: {
      context_window_tokens: 1048576,
      size: null,
      pricing: { // Free tier
        input: 0, //0.075,
        output: 0, // 0.30,
        blended: 0, // 0.23125
      },
      throughput: 176.2,
      latency: 0.63,
      longDescription: "Gemini 2.0 Flash is a model focused on pushing the boundaries of efficiency and speed. It is designed for rapid development cycles and real-time applications.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: false,
      benchmarks: {
        global: 61.47,
        reason: 55.25,
        code: 53.92,
        math: 65.62,
        science: 67.55,
        language: 40.69,
        instruction: 85.79
      }
    },
    capabilities: {
      imageInput: true,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: ["Web search", "PDF upload"],
    }
  },
  {
    id: 'gemini-2.0-flash-thinking-exp',
    label: 'Gemini 2.0 Flash Thinking',
    apiIdentifier: 'gemini-2.0-flash-thinking-exp',
    provider: ModelProvider.GOOGLE,
    shortDescription: 'Fast & efficient reasoning.',
    isAvailable: true,
    stats: {
      context_window_tokens: 1048576,
      size: null,
      pricing: { // Free tier
        input: 0, //0.075,
        output: 0, // 0.30,
        blended: 0, // 0.23125
      },
      throughput: 176.2,
      latency: 0.63,
      longDescription: "Gemini 2.0 Flash Thinking is the reasoning version of the baseline Gemini 2.0 Flash, incorporating all that's good with chain-of-thoughts.",
      isOpenSource: false,
      isExperimental: true,
      isOpenRouter: false,
      benchmarks: {
        global: 66.92,
        reason: 78.17,
        code: 53.49,
        math: 75.85,
        science: 69.37,
        language: 42.18,
        instruction: 82.47
      }
    },
    capabilities: {
      imageInput: true,
      objectGeneration: true,
      toolUsage: true,
      toolStreaming: true,
      other: ["PDF upload"],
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
      isOpenRouter: false,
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
    id: 'deepseek-reasoner', // R1
    label: 'Deepseek Reasoner',
    apiIdentifier: 'deepseek-r1',
    provider: ModelProvider.DEEP_SEEK,
    shortDescription: 'Specialized for complex reasoning tasks.',
    isAvailable: true,
    stats: {
      context_window_tokens: 128000,
      size: 70,
      pricing: {
        input: 3,
        output: 8,
        blended: 6.3
      },
      throughput: 63,
      latency: 25.03,
      longDescription: "Deepseek Reasoner is tailored for complex reasoning and problem-solving, it is well-suited for tasks requiring deep analysis and logical inference.",
      isOpenSource: true,
      isExperimental: false,
      isOpenRouter: true,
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
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: ['Reasoning', ChatToolTypes.WEB_SEARCH, ChatToolTypes.TURBO, ChatToolTypes.PRICE],

    }
  },
  {
    id: 'deepseek-chat-v3-0324', // V3
    label: 'Deepseek Chat',
    apiIdentifier: 'deepseek-chat-v3-0324',
    provider: ModelProvider.DEEP_SEEK,
    shortDescription: 'Great for conversations & coding.',
    isAvailable: true,
    stats: {
      context_window_tokens: 64000,
      size: 685,
      pricing: {
        input: 0.27,
        output: 1.1,
        blended: 0.47
      },
      throughput: 18,
      latency: 0.33,
      longDescription: "Deepseek Chat (v3) is designed for interactive conversations and coding tasks, providing smooth conversational experiences and effective code generation.",
      isOpenSource: true,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: 66.86,
        reason: 65.83,
        code: 70.90,
        math: 73.52,
        science: 60.37,
        language: 49.07,
        instruction: 81.47
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: [ChatToolTypes.WEB_SEARCH, ChatToolTypes.TURBO, ChatToolTypes.PRICE],
    }
  },
  {
    id: 'deepseek-r1-distill-llama-70b',
    label: 'Groq Reasoner',
    apiIdentifier: 'deepseek-r1-distill-llama-70b',
    provider: ModelProvider.GROQ,
    shortDescription: 'Fast inference & distilled model.',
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
      longDescription: "This distilled model based on Deepseek Reasoner and Meta Llama is designed to run on Groq's LPU, known for fast inference speeds.",
      isOpenSource: true,
      isExperimental: false,
      isOpenRouter: true,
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
      other: ['Reasoning'],
    }
  },
  {
    id: 'qwen-max',
    label: 'Qwen Max',
    apiIdentifier: 'qwen-max',
    provider: ModelProvider.QWEN,
    shortDescription: 'Suitable for complex multi-step tasks.',
    isAvailable: true,
    stats: {
      context_window_tokens: 32768,
      size: 70.6,
      pricing: {
        input: 1.6,
        output: 6.4,
        blended: 4.8
      },
      throughput: 31.23,
      latency: 1.66,
      longDescription: "Qwen-Max, based on Qwen2.5, provides the best inference performance among Qwen models, especially for complex multi-step tasks.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: 62.29,
        reason: 51.42,
        code: 64.41,
        math: 58.35,
        science: 67.93,
        language: 56.28,
        instruction: 75.35
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: [ChatToolTypes.WEB_SEARCH],
    }
  },
  {
    id: 'qwq-32b',
    label: 'Qwen QwQ',
    apiIdentifier: 'qwq-32b',
    provider: ModelProvider.QWEN,
    shortDescription: 'Enhanced performance in downstream tasks.',
    isAvailable: true,
    stats: {
      context_window_tokens: 131072,
      size: 32,
      pricing: {
        input: 0.12,
        output: 0.165,
        blended: 4.8
      },
      throughput: 41.58,
      latency: 0.45,
      longDescription: "QwQ is the reasoning model of the Qwen series. Compared with conventional instruction-tuned models, QwQ, which is capable of thinking and reasoning, can achieve significantly enhanced performance in downstream tasks, especially hard problems.",
      isOpenSource: false,
      isExperimental: false,
      isOpenRouter: true,
      benchmarks: {
        global: 71.96,
        reason: 83.50,
        code: 72.23,
        math: 77.82,
        science: 65.03,
        language: 51.35,
        instruction: 81.83
      }
    },
    capabilities: {
      imageInput: false,
      objectGeneration: false,
      toolUsage: false,
      toolStreaming: false,
      other: [ChatToolTypes.WEB_SEARCH, ChatToolTypes.TURBO, ChatToolTypes.PRICE],
    }
  },
] as const;

export const DEFAULT_MODEL_NAME: string = 'gemini-2.0-flash';
export const DEFAULT_MODEL_NAME_LIGHT: string = 'gemini-2.0-flash-lite'
export const DEFAULT_MODEL_PROVIDER: ModelProvider = ModelProvider.GOOGLE;
export const DEFAULT_EMBEDDING_NAME: string = 'text-embedding-004';