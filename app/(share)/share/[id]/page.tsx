import { notFound } from 'next/navigation';
import { getChatByShareId, getMessagesByShareId, getShareById } from '@/lib/db/queries';
import { Share } from '@/components/share';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;

  const [share, sharedChat, messagesFromDb] = await Promise.all([
    getShareById({id}),
    getChatByShareId(id),
    getMessagesByShareId(id)
  ]);

  if (!sharedChat) {
    return notFound(); // Ensure to return notFound
  }

  // TODO:
  // Filter messages after sharing date

  return (
    <Share
      share={share}
      chat={sharedChat}
      dataMessages={messagesFromDb}
    />
  );
}