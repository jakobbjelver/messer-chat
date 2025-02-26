import { enumToPgEnum } from '@/lib/utils';
import { UserRole } from '@/types';
import { JSONValue } from 'ai';
import { sql, type InferSelectModel } from 'drizzle-orm';
import {
  pgTable,
  varchar,
  timestamp,
  json,
  uuid,
  text,
  primaryKey,
  foreignKey,
  boolean,
  pgEnum,
  real,
} from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role_enum', enumToPgEnum(UserRole))

export const user = pgTable('User', {
  id: uuid('id').primaryKey().notNull().defaultRandom(),
  name: text('name').notNull(),
  email: varchar('email', { length: 64 }).notNull(),
  password: varchar('password', { length: 64 }).notNull(),
  role: userRoleEnum().notNull(),
});

export type User = InferSelectModel<typeof user>;

export const chat = pgTable('Chat', {
  id: uuid('id').primaryKey().notNull().defaultRandom(),
  createdAt: timestamp('createdAt').notNull(),
  title: text('title').notNull(),
  isPinned: boolean('isPinned').default(false),
  userId: uuid('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
});

export type Chat = InferSelectModel<typeof chat>;

export const share = pgTable('Share', {
  id: uuid('id').primaryKey().notNull().defaultRandom(),
  updatedAt: timestamp('createdAt').notNull(),
  chatId: uuid('chatId')
    .notNull()
    .references(() => chat.id, { onDelete: 'cascade' }),
});

export type Share = InferSelectModel<typeof share>;

export const knowledgeBase = pgTable('KnowledgeBase', {
  id: uuid('id').primaryKey().notNull().defaultRandom(),
  userId: uuid('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  name: text('name').notNull(),
  filePaths: text('filePaths').array().default(sql`'{}'::text[]`) // Default empty
});

export type KnowledgeBase = InferSelectModel<typeof knowledgeBase>;

export const chunk = pgTable("Chunk", {
  id: text("id").primaryKey().notNull(),
  filePath: text("filePath").notNull(),
  content: text("content").notNull(),
  embedding: real("embedding").array().notNull(),
  knowledgeBaseId: uuid('knowledgeBaseId')
    .notNull()
    .references(() => knowledgeBase.id, { onDelete: 'cascade' }),
});

export type Chunk = InferSelectModel<typeof chunk>;

export const message = pgTable('Message', {
  id: uuid('id').primaryKey().notNull().defaultRandom(),
  chatId: uuid('chatId')
    .notNull()
    .references(() => chat.id, { onDelete: 'cascade' }),
  role: varchar('role').notNull(),
  content: text('content').notNull(),
  parts: json('parts').array().notNull(),
  createdAt: timestamp('createdAt').notNull(),
  data: json('data').$type<Record<string, Record<string, JSONValue>>>(),
});

export type Message = InferSelectModel<typeof message>;

export const settings = pgTable('Settings', {
  userId: uuid('userId')
    .primaryKey()
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  instructions: json('instructions').$type<Array<JSONValue>>(),
  academia: json('academia').$type<Array<JSONValue>>(),
  advanced: json('advanced').$type<Array<JSONValue>>()
});

export type DBSettings = InferSelectModel<typeof settings>;

export const vote = pgTable(
  'Vote',
  {
    chatId: uuid('chatId')
      .notNull()
      .references(() => chat.id, { onDelete: 'cascade' }),
    messageId: uuid('messageId')
      .notNull()
      .references(() => message.id, { onDelete: 'cascade' }),
    isUpvoted: boolean('isUpvoted').notNull(),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.chatId, table.messageId] }),
    };
  },
);

export type Vote = InferSelectModel<typeof vote>;

// Change type from json to string for content column
// Add parts column