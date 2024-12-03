import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { unstable_noStore } from 'next/cache'; // Import unstable_noStore

import { auth } from '@/app/(auth)/auth';
import { Chat as PreviewChat } from '@/components/chat';
import { getChatById, getMessagesByChatId } from '@/lib/db/queries';
import { convertToUIMessages } from '@/lib/utils';
import { getModelId, getSelectedKnowledgeBaseIds } from '../../actions';

export default async function Page(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const { id } = params;

    // Opt out of static generation for this part
    unstable_noStore(); // Call this before any dynamic API calls

    const session = await auth(); // This may use headers or cookies
    const chat = await getChatById({ id });

    if (!session || !session.user) {
        return notFound(); // Ensure to return notFound
    }

    if (!chat) {
        return notFound(); // Ensure to return notFound
    }

    if (session.user.id !== chat.userId) {
        return notFound(); // Ensure to return notFound
    }

    const messagesFromDb = await getMessagesByChatId({ id });
    const selectedModelId = await getModelId();
    const selectedKnowledgeBaseIds = await getSelectedKnowledgeBaseIds();

    return (
        <PreviewChat
            id={chat.id}
            initialMessages={convertToUIMessages(messagesFromDb)}
            selectedModelId={selectedModelId}
            selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
        />
    );
}