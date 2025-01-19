import { notFound, redirect } from 'next/navigation';
import { getChatByShareId, getMessagesByShareId, getShareById } from '@/lib/db/queries';
import { Share } from '@/components/share';
import { isBefore } from 'date-fns';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;

  if (!id) {
    redirect('/');
  }

  const [share, sharedChat, messagesFromDb] = await Promise.all([
    getShareById({ id }),
    getChatByShareId(id),
    getMessagesByShareId(id)
  ]);

  if (!sharedChat) {
    return notFound(); // Ensure to return notFound
  }

  // Messages added after share should be excluded for privacy reasons
  const filteredMessages = messagesFromDb.filter(message => (
    isBefore(message.createdAt, share.updatedAt)
  ))

  return (
    <Share
      share={share}
      chat={sharedChat}
      dataMessages={filteredMessages}
    />
  );
}