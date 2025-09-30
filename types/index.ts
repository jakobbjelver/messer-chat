import { ModelProvider } from "@/lib/ai/models";
import { UserUsage } from "@/lib/db/queries";
import { Chat, DBSettings, User } from "@/lib/db/schema";

export enum UserRole {
  ADMIN = "admin",
  MODERATOR = "moderator",
  REGULAR = "regular"
}

export enum SettingsReferenceStyles {
  DEFAULT = "Default",
  HARVARD = "Harvard",
  MLA = "MLA",
  APA = "APA",
  IEEE = "IEEE",
  CUSTOM = "Custom",
}

export enum SettingsVoiceInputLanguages {
  SWEDISH = "sv-SE",
  ENGLISH = "en-US",
  DANISH = "da-DK",
  NORWEGIAN = "no-NO",
  FINNISH = "fi", 
  SPANISH = "es-ES",
  CHINESE = "zh-CN",
}

// Does not need to be undefinable - will not be part of DB as queried
export interface SettingsStats {
  activityHeatmap: {
    date: string,
    count: number
  }[];
  chatsWithMostMessages: {
    chat: Chat
    count: number
  }[],
  summaryData: {
    totalChats: number;
    totalMessages: number;
  },
  usageData: UserUsage;
}

export type AdminStats = {
  users: {
    activityHeatmap: { date: string; count: number }[];
    activeUsersToday: { user: User; messageCount: number }[];
    mostActiveUsers: { user: User; messageCount: number }[];
    usersCount: number;
  };
  usage: {
    totalCost: number;
    totalTokens: number;
    totalMessages: number;
    totalChats: number;
    averageResponseTime: number;
    conversationRatio: string;
  };
  features: {
    totalKnowledgeBases: number;
    popularModels: { id?: string, label: string; provider?: ModelProvider, count: number }[];
    totalShares: number;
  };
};

export interface CustomReferenceStyleFile {
  knowledgeBaseId?: string
  name?: string,
  pathname?: string,
  url?: string,
  size?: number,
  lastModifiedAt?: number
}

export interface SettingsAcademia {
  referenceStyle?: {
    value: SettingsReferenceStyles,
    custom?: CustomReferenceStyleFile
  }
}

export interface SettingsAdvanced {
  parameters?: {
    temperature?: number;
    maxTokens?: number;
    frequencyPenalty?: number;
    presencePenalty?: number;
    retrievalSensitivity?: number;
  },
  specialModes?: {
    isCoder?: boolean
    isEditor?: boolean
    isFocus?: boolean
    isIncognito?: boolean
    isNatural?: boolean
  }
}

export interface SettingsInstructions {
  base?: {
    active: boolean
    prompt: string
  },
  background?: {
    active: boolean
    prompt: string
  },
  voiceInput?: {
    language: SettingsVoiceInputLanguages
  },
}

export type UISettings = Omit<DBSettings, 'instructions' | 'academia' | 'advanced'> & {
  instructions: SettingsInstructions | null,
  academia: SettingsAcademia | null,
  advanced: SettingsAdvanced | null
}

export interface ParsedSettings {
  [key: string]: {
    [key: string]: string | number | boolean | undefined;
  };
}

export enum ChatToolTypes {
  WEB_SEARCH = "Web search",
  TURBO = "Turbo",
  PRICE = "Price",
  EFFORT = "Effort",
}

export type ChatTool = ChatToolTypes | Partial<Record<ChatToolTypes, string>>;

export type AdvancedParams = Partial<Record<keyof typeof ADVANCED_PARAM_KEYS, any>>;

export const ADVANCED_PARAM_KEYS = {
  temperature: 'temperature',
  maxTokens: 'maxTokens',
  frequencyPenalty: 'frequencyPenalty',
  presencePenalty: 'presencePenalty',
  retrievalSensitivity: 'retrievalSensitivity',
} as const;

// ChatTool[] should be able to look like this: [ChatToolType.WEB_SEARCH, ChatToolType.EFFORT: 'custom value']