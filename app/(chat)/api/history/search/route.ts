// /api/history/search.ts
import { auth } from '@/app/(auth)/auth';
import { searchHistory } from '@/lib/db/queries';

export async function GET(request: Request) {
  const session = await auth();

  if (!session || !session.user) {
    return Response.json('Unauthorized!', { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query') || '';

  const history = await searchHistory({ id: session.user.id!, query });
  return Response.json(history);
}