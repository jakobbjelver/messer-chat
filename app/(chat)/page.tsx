import { Chat } from '@/components/chat';
import { generateUUID } from '@/lib/utils';
import { getModelId, getSelectedKnowledgeBaseIds } from './actions';

export default async function Page() {
  const id = generateUUID();

  const [selectedModelId, selectedKnowledgeBaseIds] = await Promise.all([
    getModelId(),
    getSelectedKnowledgeBaseIds()
  ]);

  return (
    <Chat
      id={id}
      initialMessages={[]}
      selectedModelId={selectedModelId}
      selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
    />
  );
}
