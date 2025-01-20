// /api/history/search.ts
import { auth } from '@/app/(auth)/auth';
import { SearchResult } from '@/components/app-sidebar';
import { searchHistory } from '@/lib/db/queries';
import { convertHighlightToString, convertToUIMessages } from '@/lib/utils';
import { Message } from 'ai';

export async function GET(request: Request) {
  const session = await auth();

  if (!session || !session.user) {
    return Response.json('Unauthorized!', { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query') || '';

  const history = await searchHistory({ userId: session.user.id!, query });

  // Process each chat's messages to UI messages for highlight to work
  const updatedHistory = history.map(h => {
    // Extract messages with highlight
    const messagesWithHighlight = h.messages;

    // Temporarily remove highlight and convert to UI messages
    const messagesWithoutHighlight = messagesWithHighlight.map(msg => {
      const { highlight, ...rest } = msg;
      return rest;
    });

    const UImessages = convertToUIMessages(messagesWithoutHighlight);

    messagesWithHighlight.map(m => m.highlight = convertHighlightToString(m.highlight))

    // Re-add highlight to the UI messages
    const UImessagesWithHighlight = UImessages.map((uiMsg, index) => ({
      ...uiMsg,
      highlight: messagesWithHighlight[index].highlight,
    }));

    return {
      ...h,
      messages: UImessagesWithHighlight,
    };
  }) as SearchResult[];

  const historyMessageHighlights = updatedHistory.flatMap(h => h.messages)

  console.log("History messages", historyMessageHighlights)

  return Response.json(updatedHistory);
}