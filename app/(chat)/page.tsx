import { Chat } from '@/components/chat';
import { generateUUID } from '@/lib/utils';
import { getChatTools, getModelId, getSelectedKnowledgeBaseIds } from './actions';

export default async function Page() {
  const id = generateUUID();

  const [selectedModelId, selectedKnowledgeBaseIds, chatTools] = await Promise.all([
    getModelId(),
    getSelectedKnowledgeBaseIds(),
    getChatTools()
  ]);

  return (
    <Chat
      id={id}
      key={id || 'no-chat'} // This makes it possible to reset the chat error when there is no ID (on first message)
      dataMessages={[]}
      selectedModelId={selectedModelId}
      selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
      chatTools={chatTools}
    />
  );
}
