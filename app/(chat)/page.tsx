import { Chat } from '@/components/chat';
import { generateUUID } from '@/lib/utils';
import { getModelId } from './actions';

export default async function Page() {
  const id = generateUUID();

  const [selectedModelId] = await Promise.all([
    getModelId()
  ]);

  return (
    <Chat
      id={id}
      key={id || 'no-chat'} // This makes it possible to reset the chat error when there is no ID (on first message)
      dataMessages={[]}
      selectedModelId={selectedModelId}
    />
  );
}
