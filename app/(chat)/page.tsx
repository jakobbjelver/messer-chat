import { Chat } from '@/components/chat';
import { generateUUID } from '@/lib/utils';
import { getModelId, getSelectedKnowledgeBaseIds } from './actions';

export default async function Page() {
  const id = generateUUID();

  const selectedModelId = await getModelId()
  const selectedKnowledgeBaseIds = await getSelectedKnowledgeBaseIds()

  return (
    <Chat
      key={id}
      id={id}
      initialMessages={[]}
      selectedModelId={selectedModelId}
      selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
    />
  );
}
