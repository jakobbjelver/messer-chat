'use server'
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/app/(auth)/auth';
import { Chat as PreviewChat } from '@/components/chat';
import { getChatById, getMessagesByChatId } from '@/lib/db/queries';
import { getChatTools, getModelId, getSelectedKnowledgeBaseIds } from '../../actions';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;

  if (!id) {
    redirect('/');
  }

  const [session, chat, selectedModelId, selectedKnowledgeBaseIds, chatTools, messagesFromDb] = await Promise.all([
    auth(),
    getChatById({ id }),
    getModelId(),
    getSelectedKnowledgeBaseIds(),
    getChatTools(),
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
      chatTools={chatTools}
      dataMessages={messagesFromDb}
      selectedModelId={selectedModelId}
      selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
    />
  );
}