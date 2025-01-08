import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';

import { auth } from '@/app/(auth)/auth';
import { Chat as PreviewChat } from '@/components/chat';
import { DEFAULT_MODEL_NAME, models } from '@/lib/ai/models';
import { getChatById, getMessagesByChatId } from '@/lib/db/queries';
import { convertToUIMessages } from '@/lib/utils';
import { getModelId, getSelectedKnowledgeBaseIds } from '../../actions';
import { unstable_noStore } from 'next/cache';
import { Suspense } from 'react';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;

  const [session, chat, selectedModelId, selectedKnowledgeBaseIds, messagesFromDb] = await Promise.all([
    auth(),
    getChatById({ id }),
    getModelId(),
    getSelectedKnowledgeBaseIds(),
    getMessagesByChatId({ id })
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

  return (
    <PreviewChat
      id={chat.id}
      dataMessages={messagesFromDb}
      selectedModelId={selectedModelId}
      selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
    />
  );
}