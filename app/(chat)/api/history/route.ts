import { auth } from '@/app/(auth)/auth';
import { getChatsByUserId, getPinnedChatsByUserId } from '@/lib/db/queries';

export async function GET(request: Request) {
  const session = await auth();

  if (!session || !session.user) {
    return Response.json('Unauthorized!', { status: 401 });
  }
  const { searchParams } = new URL(request.url);

  const pinned = Boolean(searchParams.get('pinned')); // Ensure page is at least 1

  if(pinned) {
    const pinnedChats = await getPinnedChatsByUserId({ id: session.user.id! });
    return Response.json(pinnedChats)
  }

  const PAGINATION = 10

  const page = Math.max(parseInt(searchParams.get('page') || '1', PAGINATION), 1); // Ensure page is at least 1
  const limit = parseInt(searchParams.get('limit') || PAGINATION.toString(), PAGINATION);

  const chats = await getChatsByUserId({ id: session.user.id!, page, limit });
  return Response.json(chats);
}
