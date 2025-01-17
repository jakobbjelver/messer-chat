'use server';

import { createShare, deleteShare, getChatByShareId, getMessagesByShareId, getShareByChatId, getSharesAndChatsByUserId } from "@/lib/db/queries";
import { generateUUID } from "@/lib/utils";

export async function getChatByShareIdAction(shareId: string) {
    try {

        return await getChatByShareId(shareId);
    } catch (error) {
        console.error("Error in getChatByShareId:", error);
        throw new Error("Failed to get chat by share ID.");
    }
}

export async function getShareByChatIdAction(chatId: string) {
    try {

        return await getShareByChatId(chatId)
    } catch (error) {
        console.error("Error in getShareByChatId:", error);
        throw new Error("Failed to get share by chat ID.");
    }
}

export async function getMessagesByShareIdAction(shareId: string) {
    try {

        return await getMessagesByShareId(shareId)
    } catch (error) {
        console.error("Error in getMessagesByShareId:", error);
        throw new Error("Failed to get messages by share ID.");
    }
}

export async function getSharesAndChatsByUserIdAction(userId: string) {
    try {

        return await getSharesAndChatsByUserId(userId)

    } catch (error) {
        console.error("Error in getSharesAndChatsByUserId:", error);
        throw new Error("Failed to get shares and chats by user ID.");
    }
}

export async function createShareAction(chatId: string) {
    try {
        const newShare = {
            id: generateUUID(),
            createdAt: new Date(),
            chatId: chatId,
        };

        await createShare(newShare)

        return newShare;
    } catch (error) {
        console.error("Error in createShare:", error);
        throw new Error("Failed to create share.");
    }
}

export async function deleteShareAction(shareId: string) {
    try {
        await deleteShare(shareId)
    } catch (error) {
        console.error("Error in deleteShare:", error);
        throw new Error("Failed to delete share.");
    }
}