import { auth } from '@/app/(auth)/auth';
import { getKnowledgeBasesByUserId } from '@/lib/db/queries';

export async function GET() {
  const session = await auth();

  if (!session || !session.user) {
    return Response.json('Unauthorized!', { status: 401 });
  }

  // biome-ignore lint: Forbidden non-null assertion.
  const knowledgeBases = await getKnowledgeBasesByUserId({ id: session.user.id! });

  const publicKnowledgBases = knowledgeBases.filter(knowledgBase => knowledgBase.name !== 'READ_ONLY')
  return Response.json(publicKnowledgBases);
}