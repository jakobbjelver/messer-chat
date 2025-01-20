'use server';

import { createShare, deleteShares, getChatByShareId, getMessagesByShareId, getShareByChatId, getSharesAndChatsByUserId, importChat, updateShare } from "@/lib/db/queries";
import { Share } from "@/lib/db/schema";
import { generateUUID } from "@/lib/utils";
import { auth, signIn } from "../(auth)/auth";
import { redirect } from "next/navigation";
import { checkSession } from "../(auth)/actions";
import { ShareChat } from "@/components/share/settings/columns";

export async function getChatByShareIdAction(shareId: string) {
    try {

        return await getChatByShareId(shareId);
    } catch (error) {
        console.error("Error in getChatByShareId:", error);
        throw new Error("Failed to get chat by share ID.");
    }
}

export async function getShareByChatIdAction(chatId?: string | undefined) {

    if(!chatId) return null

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

export async function getSharesAndChatsForUserAction() {
    try {

        const session = await auth()
        const userId = session?.user?.id

        if(!userId) return

        return await getSharesAndChatsByUserId(userId) as ShareChat[]

    } catch (error) {
        console.error("Error in getSharesAndChatsByUserId:", error);
        throw new Error("Failed to get shares and chats by user ID.");
    }
}

export async function createShareAction(chatId: string) {
    try {
        const newShare: Share = {
            id: generateUUID(),
            updatedAt: new Date(),
            chatId: chatId,
        };

        await createShare(newShare)

        return newShare;
    } catch (error) {
        console.error("Error in createShare:", error);
        throw new Error("Failed to create share.");
    }
}

export async function deleteSharesAction(shareIds: string[]) {
    try {
        await deleteShares(shareIds)
    } catch (error) {
        console.error("Error in deleteShare:", error);
        throw new Error("Failed to delete share.");
    }
}

export async function updateShareAction(shareId: string) {
    try {
        const updatedShare = {
            updatedAt: new Date(),
        } as Partial<Share>;
        await updateShare({ id: shareId, updatedShare })
        return updatedShare
    } catch (error) {
        console.error("Error in deleteShare:", error);
        throw new Error("Failed to delete share.");
    }
}

export async function importSharedChat(shareId: string, userId: string) {
    try {
        const updatedShare = {
            updatedAt: new Date(),
        } as Partial<Share>;
        await updateShare({ id: shareId, updatedShare });

        return updatedShare
    } catch (error) {
        console.error("Error in deleteShare:", error);
        throw new Error("Failed to delete share.");
    }
}

export async function importChatAction(shareId: string) {
    let redirectPath: string | null = null

    const session = await checkSession()

    try {

        const user = session?.user

        const newChat = await importChat(shareId, user?.id!);

        redirectPath = `/chat/${newChat.id}`
    } catch (error: any) {
        console.error("Error in importChatAction:", error);
        throw error
    } finally {
        redirectPath && redirect(redirectPath)
    }
}