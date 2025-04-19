'server-only';

import { genSaltSync, hashSync } from 'bcrypt-ts';
import { and, asc, count, desc, eq, gt, inArray, sql } from 'drizzle-orm';

import {
  user,
  chat,
  type User,
  type Message,
  message,
  vote,
  knowledgeBase,
  chunk,
  Chunk,
  Chat,
  share,
  Share,
  DBSettings,
  settings,
} from '../schema';
import { db } from '..';
import { cache } from 'react';
import { auth } from '@/app/(auth)/auth';
import { SettingsStats, UserRole } from '@/types';
import { generateUUID, getValueFromMessageData } from '../../utils';
import { SearchResult } from '@/components/app-sidebar';
import { format } from 'date-fns';
import { LanguageModelUsage } from 'ai';
import { Model, models } from '../../ai/models';
import { isNumber } from 'lodash';

// Optionally, if not using email/pass login, you can
// use the Drizzle adapter for Auth.js / NextAuth
// https://authjs.dev/reference/adapter/drizzle

export const adminProtect = cache(async () => {
  const currenAuthtUserId = (await auth())?.user?.id

  if (!currenAuthtUserId) throw new Error('User not logged in')

  const [currentDataUser] = await getUserById(currenAuthtUserId)

  if (currentDataUser.role !== UserRole.ADMIN) throw new Error('Missing permission')

});


export async function getUser(email: string): Promise<Array<User>> {
  try {
    return await db.select().from(user).where(eq(user.email, email));
  } catch (error) {
    console.error('Failed to get user from database');
    throw error;
  }
}

export async function getUserById(id: string | null): Promise<Array<User>> {

  if (!id) return []

  try {
    return await db.select().from(user).where(eq(user.id, id));
  } catch (error) {
    console.error('Failed to get user from database');
    throw error;
  }
}

export async function createUser({ newUser }: { newUser: Omit<User, 'id'> }) {
  try {

    await adminProtect()

    const salt = genSaltSync(10);
    const hash = hashSync(newUser.password, salt);


    return await db.insert(user).values({
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      password: hash
    });
  } catch (error) {
    console.error('Failed to create user in database');
    throw error;
  }
}

export async function deleteUser(userId: string) {

  try {
    await adminProtect()

    return await db.delete(user).where(eq(user.id, userId));
  } catch (error) {
    console.error('Failed to delete user in database');
    throw error;
  }
}

export async function updateUser({
  updatedUser,
}: {
  updatedUser: Partial<User>;
}) {
  try {
    await adminProtect()

    // If a password is provided, hash it
    const updatedFields = { ...updatedUser };
    if (updatedUser.password) {
      const salt = genSaltSync(10);
      updatedFields.password = hashSync(updatedUser.password, salt);
    }

    if (!updatedUser.id) {
      throw new Error("No ID provided")
    }

    // Update the user in the database
    return await db
      .update(user)
      .set(updatedFields)
      .where(eq(user.id, updatedUser.id));
  } catch (error) {
    console.error('Failed to update user in the database');
    throw error;
  }
}

export async function updateUserName({
  id,
  name,
}: {
  id: string;
  name: string
}) {
  try {
    // Update the user in the database
    return await db
      .update(user)
      .set({ name })
      .where(eq(user.id, id));
  } catch (error) {
    console.error('Failed to update user name in the database');
    throw error;
  }
}

export async function saveChat({
  id,
  userId,
  title,
}: {
  id: string;
  userId: string;
  title: string;
}) {
  try {
    await db.insert(chat).values({
      id,
      createdAt: new Date(),
      userId,
      title,
    })
      .onConflictDoUpdate({
        target: chat.id,
        set: { title },
      });
  } catch (error) {
    console.error('Failed to save chat in database');
    throw error;
  }
}

export async function upsertSettings(updatedSettings: DBSettings) {
  try {

    await db.insert(settings).values(
      { ...updatedSettings }
    )
      .onConflictDoUpdate({
        target: settings.userId,
        set: { ...updatedSettings },
      });

  } catch (error) {
    console.error('Failed to upsert settings in database');
    throw error;
  }
}

export async function getSettingsByUserId(userId: string) {
  try {
    const result = await db
      .select()
      .from(settings)
      .where(eq(settings.userId, userId))

    return result[0]
  } catch (error) {
    console.error('Failed to get settings in database');
    throw error;
  }
}

export async function deleteChatById({ id }: { id: string }) {
  try {
    // Cascade specificed in schema
    // await db.delete(vote).where(eq(vote.chatId, id));
    // await db.delete(message).where(eq(message.chatId, id));

    return await db.delete(chat).where(eq(chat.id, id));
  } catch (error) {
    console.error('Failed to delete chat by id from database');
    throw error;
  }
}

export async function updateChatById({ id, updatedChat }: { id: string, updatedChat: Partial<Chat> }) {
  try {
    await db.update(chat).set(updatedChat).where(eq(chat.id, id));
  } catch (error) {
    console.error('Failed to update chat in database');
    throw error;
  }
}

export async function getMessageById({ id }: { id: string }) {
  try {
    return await db
      .select()
      .from(message)
      .where(eq(message.id, id))
  } catch (error) {
    console.error('Failed to get chats by user from database');
    throw error;
  }
}

export async function deleteMessageById({ id }: { id: string }) {
  try {
    return await db.delete(message).where(eq(message.id, id));
  } catch (error) {
    console.error('Failed to delete message by id from database');
    throw error;
  }
}


export async function getChatsByUserId({ id, page, limit }: { id: string, page: number, limit: number }) {
  try {
    const offset = (page - 1) * limit;
    return await db
      .select()
      .from(chat)
      .where(eq(chat.userId, id))
      .orderBy(desc(chat.createdAt))
      .limit(limit)
      .offset(offset);
  } catch (error) {
    console.error('Failed to get chats by user from database');
    throw error;
  }
}

export async function getPinnedChatsByUserId({ id }: { id: string }) {
  try {
    return await db
      .select()
      .from(chat)
      .where(and(eq(chat.userId, id), eq(chat.isPinned, true)))
      .orderBy(desc(chat.createdAt))
  } catch (error) {
    console.error('Failed to get pinned chats by user from database');
    throw error;
  }
}

export async function getKnowledgeBasesByUserId({ id }: { id: string }) {
  try {
    return await db
      .select()
      .from(knowledgeBase)
      .where(eq(knowledgeBase.userId, id))
      .orderBy(desc(knowledgeBase.createdAt));
  } catch (error) {
    console.error('Failed to get knowledge bases by user from database');
    throw error;
  }
}

export async function saveKnowledgeBase({
  name,
  userId
}: {
  name: string;
  userId: string
}) {
  try {
    const returning = await db
      .insert(knowledgeBase).values({
        name,
        userId
      })
      .returning();

    return returning[0]
  } catch (error) {
    console.error('Failed to save chat in database');
    throw error;
  }
}

export async function deleteKnowledgeBase(id: string) {

  try {
    return await db.delete(knowledgeBase).where(eq(knowledgeBase.id, id));
  } catch (error) {
    console.error('Failed to delete knowledge base in database');
    throw error;
  }
}

export async function insertChunks({ chunks }: { chunks: Chunk[] }) {
  return await db.insert(chunk).values(chunks);
}

export async function getChunksByFilePaths({
  filePaths,
}: {
  filePaths: Array<string>;
}) {
  return await db
    .select()
    .from(chunk)
    .where(inArray(chunk.filePath, filePaths));
}

export async function deleteChunksByFilePaths({
  filePaths,
}: {
  filePaths: string[];
}) {
  return await db.delete(chunk).where(inArray(chunk.filePath, filePaths));
}

export async function getChunksByKnowledgeBases({
  knowledgeBaseIds,
}: {
  knowledgeBaseIds: string[];
}) {
  return await db
    .select()
    .from(chunk)
    .where(inArray(chunk.knowledgeBaseId, knowledgeBaseIds));
}

export async function deleteChunksByKnowledgeBases({
  knowledgeBaseIds,
}: {
  knowledgeBaseIds: string[];
}) {
  return await db
    .delete(chunk)
    .where(inArray(chunk.knowledgeBaseId, knowledgeBaseIds));
}

export async function getChatById({ id }: { id: string }) {
  try {
    const [selectedChat] = await db.select().from(chat).where(eq(chat.id, id));
    return selectedChat;
  } catch (error) {
    console.error('Failed to get chat by id from database');
    throw error;
  }
}

export async function getShareById({ id }: { id: string }) {
  try {
    const [selectedChat] = await db.select().from(share).where(eq(share.id, id));
    return selectedChat;
  } catch (error) {
    console.error('Failed to get share by id from database');
    throw error;
  }
}

export async function saveMessages({ messages }: { messages: Array<Message> }) {
  try {
    await db
      .insert(message)
      .values(messages)
      .onConflictDoUpdate({ // Conflict ID = Upsert (regenerated message from retry)
        target: message.id,
        set: {
          content: sql.raw(`excluded.${message.content.name}`),
          parts: sql.raw(`excluded.${message.parts.name}`),
          data: sql.raw(`excluded.${message.data.name}`),
        },
      });
  } catch (error) {
    console.error('Failed to save messages in database', error);
    throw error;
  }
}

export async function getMessagesByChatId({ id }: { id: string }) {
  try {
    return await db
      .select()
      .from(message)
      .where(eq(message.chatId, id))
      .orderBy(asc(message.createdAt)) as Message[];
  } catch (error) {
    console.error('Failed to get messages by chat id from database', error);
    throw error;
  }
}

export async function voteMessage({
  chatId,
  messageId,
  type,
}: {
  chatId: string;
  messageId: string;
  type: 'up' | 'down';
}) {
  try {
    const [existingVote] = await db
      .select()
      .from(vote)
      .where(and(eq(vote.messageId, messageId)));

    if (existingVote) {
      return await db
        .update(vote)
        .set({ isUpvoted: type === 'up' })
        .where(and(eq(vote.messageId, messageId), eq(vote.chatId, chatId)));
    }
    return await db.insert(vote).values({
      chatId,
      messageId,
      isUpvoted: type === 'up',
    });
  } catch (error) {
    console.error('Failed to upvote message in database', error);
    throw error;
  }
}

export async function getVotesByChatId({ id }: { id: string }) {
  try {
    return await db.select().from(vote).where(eq(vote.chatId, id));
  } catch (error) {
    console.error('Failed to get votes by chat id from database', error);
    throw error;
  }
}

export async function searchHistory({ userId, query }: { userId: string, query: string }) {
  try {
    // Split the query into words and join them with the '&' operator
    const tsQueryString = query
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .join(' & ');

    // Fetch all relevant messages and their associated chats
    const results = await db
      .select({
        chat: chat,
        message: message,
        // Use the PG function for highlighting as well
        highlight: sql`ts_headline(
          'english',
          extract_text_from_parts(${message.parts}),
          to_tsquery('english', ${tsQueryString}),
          'MaxWords=20, MinWords=10, StartSel=⦗, StopSel=⦘'
        )`,
      })
      .from(message)
      .leftJoin(chat, eq(message.chatId, chat.id))
      .where(
        and(
          eq(chat.userId, userId),
          // Use the PG function in the WHERE clause to match the index
          sql `to_tsvector('english', extract_text_from_parts(${message.parts})) @@ to_tsquery('english', ${tsQueryString})`
        )
      )
      .groupBy(chat.id, message.id)
      .orderBy(sql `MIN(${message.createdAt})`);



    // Group messages by chat
    const groupedChats = results.reduce((acc, result) => {
       // Ensure result and result.chat are not null/undefined before accessing properties
      if (!result?.chat?.id) {
        console.warn("Skipping result with missing chat or chat ID:", result);
        return acc;
      }
      const chatId = result.chat.id;


      // Check if the chat already exists in the accumulator
      if (!acc[chatId]) {
        // If not, create a new entry for the chat
        acc[chatId] = {
          chat: result.chat as Chat, // Use type assertion here
          messages: [],
        };
      }

       // Ensure result.message is not null/undefined before spreading
      if (!result.message) {
        console.warn("Skipping result with missing message:", result);
        return acc; // Or handle appropriately
      }


      // Push the message content into the messages array
      // Ensure highlight is treated as string | null for type safety
       const highlightValue = typeof result.highlight === 'string' ? result.highlight : null;
      acc[chatId].messages.push({
        ...result.message,
        highlight: highlightValue
      } as Message & { highlight: string | null });


      return acc;
    }, {} as Record < string, {
      chat: Chat; 
      messages: (Message & {
        highlight: string | null
      })[]
    } > );


    // console.log("Returned searches: ", Object.values(groupedChats))

    // Convert the grouped object back into an array
    const test = Object.values(groupedChats)
    return Object.values(groupedChats);

  } catch (error) {
    console.error('Failed to get messages with chat by user and query from database', error);
    throw error;
  }
}

export async function getAllUsers() {
  await adminProtect()

  return await db.select().from(user);
}

export async function getChatByShareId(shareId: string) {
  const result = await db.select({
    chat: chat,
  }).from(share)
    .where(eq(share.id, shareId))
    .innerJoin(chat, eq(share.chatId, chat.id))
    .limit(1);

  return result[0]?.chat;
}

export async function getShareByChatId(chatId: string) {
  const result = await db.select({
    share: share,
  }).from(chat)
    .where(eq(chat.id, chatId))
    .innerJoin(share, eq(chat.id, share.chatId))
    .limit(1);

  return result[0]?.share;
}

export async function getMessagesByShareId(shareId: string) {
  const result = await db.select({
    message: message,
  }).from(share)
    .where(eq(share.id, shareId))
    .innerJoin(chat, eq(share.chatId, chat.id))
    .innerJoin(message, eq(chat.id, message.chatId))
    .orderBy(asc(message.createdAt));

  return result.map(item => item.message);
}

export async function getSharesAndChatsByUserId(userId: string) {
  return await db.select({
    share: share,
    chat: chat,
  }).from(chat)
    .where(eq(chat.userId, userId))
    .orderBy(desc(share.updatedAt))
    .innerJoin(share, eq(chat.id, share.chatId));
}

export async function createShare(newShare: Share) {
  await db.insert(share).values(newShare);
  return newShare;
}

export async function deleteShares(shareIds: string[]) {
  await db.delete(share).where(inArray(share.id, shareIds));
}

export async function updateShare({
  id,
  updatedShare
}: {
  id: string;
  updatedShare: Partial<Share>
}) {
  try {
    // Update the user in the database
    await db
      .update(share)
      .set(updatedShare)
      .where(eq(share.id, id))
  } catch (error) {
    console.error('Failed to update share');
    throw error;
  }
}

export async function importChat(shareId: string, userId: string) {
  try {
    // 1. Get the shared chat and its messages
    const sharedChat = await getChatByShareId(shareId);
    if (!sharedChat) {
      throw new Error("Shared chat not found");
    }
    const messages = await getMessagesByShareId(shareId);

    // 2. Create a new chat for the current user
    const newChatId = generateUUID();
    const newChat = {
      ...sharedChat,
      id: newChatId,
      userId: userId,
      createdAt: new Date(),
      isPinned: false, // Reset isPinned
    };
    await saveChat(newChat);

    // 3. Copy messages to the new chat
    const newMessages = messages.map((message) => ({
      ...message,
      id: generateUUID(),
      chatId: newChatId,
      createdAt: new Date(),
    }));
    await saveMessages({ messages: newMessages });

    return newChat;
  } catch (error) {
    console.error("Error in importChat:", error);
    throw new Error("Failed to import chat.");
  }
}

export const getStatsByUserId = async (
  userId: string
): Promise<SettingsStats> => {
  // 1. Activity Heatmap
  const activityHeatmapDataPromise = db
    .select({
      date: sql<Date>`DATE(${message.createdAt})`.mapWith(
        (date) => date
      ),
      count: count(),
    })
    .from(message)
    .innerJoin(chat, eq(message.chatId, chat.id))
    .where(eq(chat.userId, userId))
    .groupBy(sql`DATE(${message.createdAt})`);


  // 2. Chats with Most Messages
  const chatsWithMostMessagesPromise: Promise<SettingsStats['chatsWithMostMessages']> = db
    .select({
      chat: chat,
      count: count(),
    })
    .from(chat)
    .innerJoin(message, eq(chat.id, message.chatId))
    .where(eq(chat.userId, userId))
    .groupBy(chat.id)
    .orderBy(sql`count DESC`)
    .limit(5)

  // 5. Summary Data
  const summaryDataPromise = db
    .select({
      totalChats: sql<number>`COUNT(${chat.id})`.mapWith(val => val),
      totalMessages: sql<number>`COALESCE(SUM(CASE WHEN ${message.id} IS NOT NULL THEN 1 ELSE 0 END), 0)`.mapWith(val => val),
    })
    .from(chat)
    .where(eq(chat.userId, userId))
    .leftJoin(message, eq(chat.id, message.chatId))
    .then(async (res) => {
      const totalChats = await db.select({ count: count() }).from(chat).where(eq(chat.userId, userId)).then(res => res[0]?.count || 0)
      return {
        totalChats: totalChats,
        totalMessages: res[0]?.totalMessages || 0,
      };
    });

  const usageDataPromise = await getUsageByUserId(userId)

  const [
    activityHeatmapData,
    chatsWithMostMessages,
    summaryData,
    usageData
  ] = await Promise.all([
    activityHeatmapDataPromise,
    chatsWithMostMessagesPromise,
    summaryDataPromise,
    usageDataPromise
  ])

  const activityHeatmap: SettingsStats['activityHeatmap'] = activityHeatmapData.map(({ date, count }) => {
    return {
      date: format(date, 'yyyy-MM-dd'),
      count
    }
  })

  return {
    activityHeatmap,
    chatsWithMostMessages,
    summaryData,
    usageData
  };
};

// Totals
export type UserUsage = {
  spent: number; // $
  tokens: number;
  responseTime: number; // seconds
};

export const getUsageByUserId = async (
  userId: string
): Promise<UserUsage> => {
  const messages = await db
    .select({
      data: message.data,
    })
    .from(message)
    .innerJoin(chat, eq(message.chatId, chat.id))
    .where(eq(chat.userId, userId));

  let spent = 0
  let tokens = 0
  let totalResponseTime = 0
  let validResponseTimeCount = 0

  messages.map((messageRow) => {

    const usageData = getValueFromMessageData(messageRow.data, 'usage') as LanguageModelUsage | undefined
    const costData = getValueFromMessageData(messageRow.data, 'cost') as number | undefined
    const modelData = getValueFromMessageData(messageRow.data, 'model') as any | undefined
    const timeToRespond = getValueFromMessageData(messageRow.data, 'timeToRespond') as number | undefined

    if (timeToRespond && isNumber(timeToRespond)) {
      totalResponseTime += timeToRespond
      validResponseTimeCount++
    }

    let model: Model | null = null

    // Used to be just label, now also with ID
    const modelId = typeof modelData === 'object' && 'id' in modelData ? modelData.id : null

    if (modelId) {
      model = models.find(model => model.id === modelId) || null
    } else {
      const modelLabel = typeof modelData === 'string' ? modelData : null
      model = models.find(model => model.label === modelLabel) || null
    }

    const inputSpend = model && model.stats.pricing.input && usageData?.promptTokens ? model.stats.pricing.input * (usageData.promptTokens / 1000000) : 0
    const outputSpend = model && model.stats.pricing.output && usageData?.completionTokens ? model.stats.pricing.output * usageData.completionTokens / 1000000 : 0

    console.log("costData", costData)

    spent += isNumber(costData) && costData || (inputSpend + outputSpend)

    tokens += usageData?.totalTokens || 0

  });

  return {
    spent,
    tokens,
    responseTime: totalResponseTime / validResponseTimeCount,
  }
};