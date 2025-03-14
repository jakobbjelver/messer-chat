'server-only';

import { and, asc, count, desc, eq, gt, gte, inArray, sql } from 'drizzle-orm';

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
import { AdminStats, SettingsStats, UserRole } from '@/types';
import { generateUUID, getValueFromMessageData } from '../../utils';
import { SearchResult } from '@/components/app-sidebar';
import { format } from 'date-fns';
import { LanguageModelUsage } from 'ai';
import { Model, ModelProvider, models } from '../../ai/models';
import { isNumber } from 'lodash';
import { adminProtect } from '.';

export const getAdminStats = async (): Promise<AdminStats> => {

    await adminProtect()

    const [usersStats, usageStats, featuresStats] = await Promise.all([
        getAdminUsersStats(),
        getAdminUsageStats(),
        getAdminFeaturesStats(),
    ]);

    return {
        users: usersStats,
        usage: usageStats,
        features: featuresStats,
    };
};

// Users section - activity patterns and user engagement
const getAdminUsersStats = async () => {

    // Total users
    const usersCountPromise = db
        .select({
            count: count(),
        })
        .from(user)
        .then(res => res[0]?.count || 0);

    // Activity heatmap across all users
    const activityHeatmapDataPromise = db
        .select({
            date: sql<Date>`DATE(${message.createdAt})`.mapWith((date) => date),
            count: count(),
        })
        .from(message)
        .groupBy(sql`DATE(${message.createdAt})`);

    // Active users today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeUsersTodayPromise = db
        .select({
            user: user,
            messageCount: count(),
        })
        .from(user)
        .innerJoin(chat, eq(user.id, chat.userId))
        .innerJoin(message, eq(chat.id, message.chatId))
        .where(gte(message.createdAt, today))
        .groupBy(user.id)
        .orderBy(sql`count(*) DESC`);

    // Most active users leaderboard (all time)
    const mostActiveUsersPromise = db
        .select({
            user: user,
            messageCount: count(),
        })
        .from(user)
        .innerJoin(chat, eq(user.id, chat.userId))
        .innerJoin(message, eq(chat.id, message.chatId))
        .groupBy(user.id)
        .orderBy(sql`count(*) DESC`)
        .limit(10);

    const [activityHeatmapData, activeUsersToday, mostActiveUsers, usersCount] = await Promise.all([
        activityHeatmapDataPromise,
        activeUsersTodayPromise,
        mostActiveUsersPromise,
        usersCountPromise
    ]);

    const activityHeatmap = activityHeatmapData.map(({ date, count }) => ({
        date: format(date, 'yyyy-MM-dd'),
        count
    }));

    return {
        activityHeatmap,
        activeUsersToday,
        mostActiveUsers,
        usersCount
    };
};

// Usage section - platform usage and performance metrics
const getAdminUsageStats = async () => {
    // Get basic counts (total messages, chats)
    const totalsPromise = db
        .select({
            totalChats: count(chat.id),
            totalMessages: count(message.id),
        })
        .from(chat)
        .leftJoin(message, eq(chat.id, message.chatId))
        .then(res => ({
            totalChats: res[0]?.totalChats || 0,
            totalMessages: res[0]?.totalMessages || 0
        }));

    // Get all message data for cost, tokens, response time calculations
    const messagesPromise = db
        .select({
            data: message.data,
            role: message.role, // Add role to determine user vs assistant
        })
        .from(message);

    const [totals, messages] = await Promise.all([
        totalsPromise,
        messagesPromise
    ]);

    // Calculate cost, tokens, and response time
    let totalCost = 0;
    let totalTokens = 0;
    let totalResponseTime = 0;
    let validResponseTimeCount = 0;

    let userTokens = 0;
    let assistantTokens = 0;
    let messagesWithTokenData = 0;

    messages.forEach((messageRow) => {
        const usageData = getValueFromMessageData(messageRow.data, 'usage') as LanguageModelUsage | undefined;
        const costData = getValueFromMessageData(messageRow.data, 'cost') as number | undefined;
        const modelData = getValueFromMessageData(messageRow.data, 'model') as any | undefined;
        const timeToRespond = getValueFromMessageData(messageRow.data, 'timeToRespond') as string | undefined;

        // Model identification logic (same as in your original function)
        let model: Model | null = null;
        const modelId = typeof modelData === 'object' && 'id' in modelData ? modelData.id : null;

        if (modelId) {
            model = models.find(model => model.id === modelId) || null;
        } else {
            const modelLabel = typeof modelData === 'string' ? modelData : null;
            model = models.find(model => model.label === modelLabel) || null;
        }

        // Calculate costs
        const inputSpend = model && model.stats.pricing.input && usageData?.promptTokens
            ? model.stats.pricing.input * (usageData.promptTokens / 1000000)
            : 0;

        const outputSpend = model && model.stats.pricing.output && usageData?.completionTokens
            ? model.stats.pricing.output * usageData.completionTokens / 1000000
            : 0;

        totalCost += isNumber(costData) && costData || (inputSpend + outputSpend)
        totalTokens += usageData?.totalTokens || 0;

        // Add this for conversation ratio
        if (usageData) {
            messagesWithTokenData++;

            // For assistant messages, count completion tokens
            if (messageRow.role === 'assistant') {
                assistantTokens += usageData.completionTokens || 0;
            }

            // For user messages or to get user tokens from assistant's prompt
            if (messageRow.role === 'user' || messageRow.role === 'assistant') {
                if (usageData.promptTokens && messageRow.role === 'assistant') {
                    userTokens += usageData.promptTokens;
                } else if (messageRow.role === 'user') {
                    userTokens += usageData.totalTokens || 0;
                }
            }
        }

        // Parse response time
        const timeToRespondValue = timeToRespond?.split(" ")[0];
        const seconds = timeToRespondValue ? Number(timeToRespondValue) : NaN;

        if (!isNaN(seconds)) {
            totalResponseTime += seconds;
            validResponseTimeCount++;
        }
    });

    // Calculate the conversation ratio
    const totalRatioTokens = userTokens + assistantTokens;
    const userPercentage = totalRatioTokens > 0 ? (userTokens / totalRatioTokens) * 100 : 0;
    const assistantPercentage = totalRatioTokens > 0 ? (assistantTokens / totalRatioTokens) * 100 : 0;

    const conversationRatio = `${userPercentage.toFixed(0)}% / ${assistantPercentage.toFixed(0)}%`;

    return {
        totalCost,
        totalTokens,
        totalMessages: totals.totalMessages,
        totalChats: totals.totalChats,
        averageResponseTime: validResponseTimeCount > 0 ? totalResponseTime / validResponseTimeCount : 0,
        conversationRatio
    };
};

// Features section - feature usage analysis
const getAdminFeaturesStats = async () => {
    // Total knowledge bases
    const knowledgeBasesCountPromise = db
        .select({
            count: count(),
        })
        .from(knowledgeBase)
        .then(res => res[0]?.count || 0);

    // Total shares
    const sharesCountPromise = db
        .select({
            count: count(),
        })
        .from(share)
        .then(res => res[0]?.count || 0);

    // Messages for model popularity and token analysis
    const messagesPromise = db
        .select({
            data: message.data,
        })
        .from(message);

    const [knowledgeBasesCount, sharesCount, messages] = await Promise.all([
        knowledgeBasesCountPromise,
        sharesCountPromise,
        messagesPromise
    ]);

    // Calculate model popularity and token usage
    // Change from simple string:count map to using a compound key
    const modelCounts: Record<string, { id?: string; count: number, provider?: ModelProvider }> = {};

    messages.forEach((messageRow) => {
        const modelData = getValueFromMessageData(messageRow.data, 'model') as any | undefined;

        // Track both the model name and ID
        let modelName = '';
        let modelId: string | undefined = undefined;
        let modelProvider: ModelProvider | undefined = undefined;

        if (typeof modelData === 'string') {
            // Just a string model name
            modelName = modelData;
            // Try to find ID from models array if it matches a label
            const matchedModel = models.find(m => m.label === modelData);
            modelId = matchedModel?.id;
            modelProvider = matchedModel?.provider;
        } else if (typeof modelData === 'object' && modelData) {
            if ('label' in modelData && modelData.label) {
                modelName = modelData.label;
                // If we have both label and id in the object
                if ('id' in modelData && modelData.id) {
                    modelId = modelData.id;

                    const matchedModel = models.find(m => m.id === modelId);
                    modelProvider = matchedModel?.provider;
                }
            } else if ('id' in modelData && modelData.id) {
                modelId = modelData.id;
                // Try to get label from models array
                const model = models.find(m => m.id === modelData.id);
                modelName = model?.label || modelData.id; // Fallback to ID if no label found
                modelProvider = model?.provider;
            }
        }

        // Only track if we have at least a model name
        if (modelName) {
            // Use modelName as key to aggregate counts
            if (!modelCounts[modelName]) {
                modelCounts[modelName] = { id: modelId, provider: modelProvider, count: 0 };
            }
            modelCounts[modelName].count += 1;
        }
    });

    // Convert model counts to the desired output format
    const popularModels = Object.entries(modelCounts)
        .map(([label, data]) => ({
            label,
            id: data.id,
            count: data.count
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    return {
        totalKnowledgeBases: knowledgeBasesCount,
        popularModels,
        totalShares: sharesCount,
    };
};