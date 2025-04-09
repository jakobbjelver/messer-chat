import { ChatToolTypes } from "@/types";

export enum ModelProvider {
  GOOGLE = 'google',
  OPEN_AI = 'openai',
  X_AI = 'xai',
  DEEP_SEEK = 'deepseek',
  GROQ = 'groq',
  QWEN = 'qwen',
  ANTHROPIC = 'anthropic',
  PERPLEXITY = 'perplexity',
  META = 'meta-llama'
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
    livebench: {
      id: string | null;
      global?: number | undefined;
      reason?: number | undefined; // Reasoning
      code?: number | undefined; // Coding
      math?: number | undefined; // Mathematics
      science?: number | undefined; // Data analysis
      language?: number | undefined; // Language
      instruction?: number | undefined; // IF
    },
    chatbotArena: {
      id: string | null;
    }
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
          output: 0.6,
          blended: 0.4875
        },
        throughput: 167,
        latency: 0.38,
        longDescription: 'GPT-4o mini is a smaller, more efficient version of the GPT-4o model, designed for speed and affordability, it is intended for a range of tasks where high performance is needed but resources are limited.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'gpt-4o-mini-2024-07-18',
            global: 39.37,
            reason: 25.64,
            code: 25.48,
            math: 38.05,
            science: 49.96,
            language: 29.88,
            instruction: 56.8
          },
          chatbotArena: {
            id: 'gpt-4o-mini-2024-07-18' 
          }
        }
      },
      capabilities: {
        imageInput: true,
        objectGeneration: true,
        toolUsage: true,
        toolStreaming: true,
        other: ['Web search']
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
        longDescription: 'The o3-mini model is designed by OpenAI for tasks that require a balance of speed and accuracy, making it suitable for real-time applications and high throughput scenarios.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'o3-mini-2025-01-31-high',
            global: 72.42,
            reason: 74.36,
            code: 65.48,
            math: 76.55,
            science: 70.64,
            language: 56.86,
            instruction: 84.36
          },
          chatbotArena: {
            id: 'o3-mini-high' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Reasoning', 'Effort', 'Web search']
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
        longDescription: 'A research preview of OpenAI’s latest language model, building on previous iterations with improvements in world knowledge, contextual coherence, and the ability to follow user intent more effectively.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: true,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'gpt-4.5-preview-2025-02-27',
            global: 63.42,
            reason: 54.42,
            code: 49,
            math: 67.94,
            science: 64.33,
            language: 64.76,
            instruction: 72.33
          },
          chatbotArena: {
            id: '' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Reasoning', 'Web search']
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
        longDescription: 'The latest and strongest model family from OpenAI, o1 is designed to spend more time thinking before responding.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'o1-2024-12-17-high',
            global: 73.53,
            reason: 77.47,
            code: 57.14,
            math: 79.28,
            science: 65.47,
            language: 72.15,
            instruction: 81.55
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Reasoning', 'Web search']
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
        longDescription: 'Claude 3.7 Sonnet is an advanced large language model with improved reasoning, coding, and problem-solving capabilities.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'claude-3-7-sonnet-20250219-thinking-64k',
            global: 72.6,
            reason: 76.17,
            code: 44.67,
            math: 79,
            science: 74.05,
            language: 68.27,
            instruction: 81.25
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Reasoning', 'PDF upload', 'Web search']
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
        longDescription: 'Sonar Reasoning Pro is a reasoning model provided by Perplexity based on DeepSeek R1. It allows for utilization of long chain of thought with built-in web search.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'null',
            global: undefined,
            reason: undefined,
            code: undefined,
            math: undefined,
            science: undefined,
            language: undefined,
            instruction: undefined
          },
          chatbotArena: {
            id: '' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Reasoning', 'Built-in web research']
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
        longDescription: 'Sonar Deep Research by Perplexity conducts comprehensive, expert-level research and synthesizes it into accessible, actionable reports.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'null',
            global: undefined,
            reason: undefined,
            code: undefined,
            math: undefined,
            science: undefined,
            language: undefined,
            instruction: undefined
          },
          chatbotArena: {
            id: '' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Built-in web research']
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
        pricing: {
          input: 0,
          output: 0,
          blended: 0
        },
        throughput: 125.7,
        latency: 9.32,
        longDescription: 'Gemini 2.5 Pro is an experimental model designed for complex tasks and handling large amounts of data. It is excellent for research and creative projects.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: true,
        isOpenRouter: false,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'gemini-2.5-pro-exp-03-25',
            global: 78.68,
            reason: 87.53,
            code: 58.09,
            math: 89.16,
            science: 79.89,
            language: 69.31,
            instruction: 80.59
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: true,
        objectGeneration: true,
        toolUsage: true,
        toolStreaming: true,
        other: ['Web search', 'PDF upload']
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
        pricing: {
          input: 0,
          output: 0,
          blended: 0
        },
        throughput: 176.2,
        latency: 0.63,
        longDescription: 'Gemini 2.0 Flash is a model focused on pushing the boundaries of efficiency and speed. It is designed for rapid development cycles and real-time applications.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: false,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'gemini-2.0-flash-001',
            global: 58.2,
            reason: 44.25,
            code: 26.19,
            math: 63.19,
            science: 67.55,
            language: 42.39,
            instruction: 85.79
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: true,
        objectGeneration: true,
        toolUsage: true,
        toolStreaming: true,
        other: ['Web search', 'PDF upload']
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
        pricing: {
          input: 0,
          output: 0,
          blended: 0
        },
        throughput: 176.2,
        latency: 0.63,
        longDescription: 'Gemini 2.0 Flash Thinking is the reasoning version of the baseline Gemini 2.0 Flash, incorporating all that\'s good with chain-of-thoughts.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: true,
        isOpenRouter: false,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'gemini-2.0-flash-thinking-exp-01-21',
            global: 64.65,
            reason: 61.5,
            code: 35.71,
            math: 74.81,
            science: 69.37,
            language: 48.43,
            instruction: 82.47
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: true,
        objectGeneration: true,
        toolUsage: true,
        toolStreaming: true,
        other: ['PDF upload']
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
          input: 2,
          output: 10,
          blended: 8
        },
        throughput: null,
        latency: null,
        longDescription: 'Grok-2 is designed with a focus on reasoning and access to up-to-date information, making it ideal for applications that require deep understanding and current data.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: false,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'grok-2-1212',
            global: 50.53,
            reason: 36.72,
            code: 26.14,
            math: 55.94,
            science: 54.45,
            language: 45.79,
            instruction: 69.63
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: true,
        toolUsage: true,
        toolStreaming: true,
        other: []
      }
    },
{
      id: 'deepseek-reasoner',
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
        longDescription: 'Deepseek Reasoner is tailored for complex reasoning and problem-solving, it is well-suited for tasks requiring deep analysis and logical inference.', // Escape single quotes in longDescription
        isOpenSource: true,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'deepseek-r1',
            global: 69.2,
            reason: 76.58,
            code: 48.48,
            math: 77.91,
            science: 67.6,
            language: 54.77,
            instruction: 79.49
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Reasoning', 'Web search', 'Turbo', 'Price']
      }
    },
{
      id: 'deepseek-chat-v3-0324',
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
        longDescription: 'Deepseek Chat (v3) is designed for interactive conversations and coding tasks, providing smooth conversational experiences and effective code generation.', // Escape single quotes in longDescription
        isOpenSource: true,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'deepseek-v3-0324',
            global: 59.76,
            reason: 44.28,
            code: 40.52,
            math: 71.44,
            science: 60.37,
            language: 46.82,
            instruction: 81.47
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Web search', 'Turbo', 'Price']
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
        longDescription: 'This distilled model based on Deepseek Reasoner and Meta Llama is designed to run on Groq\'s LPU, known for fast inference speeds.', // Escape single quotes in longDescription
        isOpenSource: true,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'deepseek-r1-distill-llama-70b',
            global: 55.99,
            reason: 59.81,
            code: 46.62,
            math: 58.8,
            science: 55.93,
            language: 37.05,
            instruction: 69.94
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Reasoning']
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
        longDescription: 'Qwen-Max, based on Qwen2.5, provides the best inference performance among Qwen models, especially for complex multi-step tasks.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'qwen2.5-max',
            global: 57.45,
            reason: 38.53,
            code: 33.81,
            math: 56.87,
            science: 67.93,
            language: 58.37,
            instruction: 75.35
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Web search']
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
        longDescription: 'QwQ is the reasoning model of the Qwen series. Compared with conventional instruction-tuned models, QwQ, which is capable of thinking and reasoning, can achieve significantly enhanced performance in downstream tasks, especially hard problems.', // Escape single quotes in longDescription
        isOpenSource: false,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'qwq-32b',
            global: 67.85,
            reason: 76.72,
            code: 43,
            math: 76.08,
            science: 65.03,
            language: 51.48,
            instruction: 81.83
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: false,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Web search', 'Turbo', 'Price']
      }
    },
{
      id: 'llama-4-maverick',
      label: 'Llama 4 Maverick',
      apiIdentifier: 'llama-4-maverick',
      provider: ModelProvider.META,
      shortDescription: 'Optimized for vision-language tasks.',
      isAvailable: true,
      stats: {
        context_window_tokens: 1048576,
        size: 17,
        pricing: {
          input: 0.19,
          output: 0.85,
          blended: 0
        },
        throughput: 97.66,
        latency: 0.36,
        longDescription: 'Optimized for vision-language tasks, Maverick is instruction-tuned for assistant-like behavior, image reasoning, and general-purpose multimodal interaction.', // Escape single quotes in longDescription
        isOpenSource: true,
        isExperimental: false,
        isOpenRouter: true,
        benchmarks: {
          livebench: { // Last updated Wed Apr 09 2025
            id: 'llama-4-maverick-17b-128e-instruct',
            global: 56.51,
            reason: 43.83,
            code: 37.43,
            math: 60.58,
            science: 59.03,
            language: 49.65,
            instruction: 75.75
          },
          chatbotArena: {
            id: 'o1-2024-12-17' 
          }
        }
      },
      capabilities: {
        imageInput: true,
        objectGeneration: false,
        toolUsage: false,
        toolStreaming: false,
        other: ['Web search', 'Turbo', 'Price']
      }
    }
] as const;

export const DEFAULT_MODEL_NAME: string = 'gemini-2.0-flash';
export const DEFAULT_MODEL_NAME_LIGHT: string = 'gemini-2.0-flash-lite'
export const DEFAULT_MODEL_PROVIDER: ModelProvider = ModelProvider.GOOGLE;
export const DEFAULT_EMBEDDING_NAME: string = 'text-embedding-004';