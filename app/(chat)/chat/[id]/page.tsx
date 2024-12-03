import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';

import { auth } from '@/app/(auth)/auth';
import { Chat as PreviewChat } from '@/components/chat';
import { DEFAULT_MODEL_NAME, models } from '@/lib/ai/models';
import { getChatById, getMessagesByChatId } from '@/lib/db/queries';
import { convertToUIMessages } from '@/lib/utils';
import { getModelId, getSelectedKnowledgeBaseIds } from '../../actions';
import { unstable_noStore } from 'next/cache';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;

  unstable_noStore(); // Call this before any dynamic API calls

  try {
    const [session, chat] = await Promise.all([
      auth(),
      getChatById({ id })
    ]);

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

    const [selectedModelId, selectedKnowledgeBaseIds] = await Promise.all([
      getModelId(),
      getSelectedKnowledgeBaseIds()
    ]);

    return (
      <PreviewChat
        id={chat.id}
        initialMessages={convertToUIMessages(messagesFromDb)}
        selectedModelId={selectedModelId}
        selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
      />
    );
  } catch (error) {
    console.error("Error fetching session or chat:", error);
    return notFound(); // Handle any errors by returning notFound
  }
}