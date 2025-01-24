import type { ChatRequestOptions, Message } from 'ai';
import { toast } from 'sonner';
import { useSWRConfig } from 'swr';
import { useCopyToClipboard } from 'usehooks-ts';

import type { Vote } from '@/lib/db/schema';
import { getMessageIdFromAnnotations, getValueFromMessageData } from '@/lib/utils';

import { ThumbDownIcon, ThumbUpIcon } from './icons';
import { Button } from './ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { Copy, CopyCheck, Info, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { CopyButton } from './copy-button';
import { formatRelative } from 'date-fns';

export function MessageActions({
  chatId,
  message,
  vote,
  isLoading,
  retry,
}: {
  chatId: string;
  message: Message;
  vote: Vote | undefined;
  isLoading: boolean;
  retry: ((chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined>) | null
}) {
  const { mutate } = useSWRConfig();
  const [_, copyToClipboard] = useCopyToClipboard();

  if (isLoading) return null;
  if (message.role === 'user') return null;
  if (message.toolInvocations && message.toolInvocations.length > 0)
    return null;

  const knowledgeBases = getValueFromMessageData(message.data, 'knowledgeBases') as string[] | undefined

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-row gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <CopyButton content={message.content} />
          </TooltipTrigger>
          <TooltipContent>Copy</TooltipContent>
        </Tooltip>

        {retry && <Tooltip>
          <TooltipTrigger asChild>
            <Button
              disabled={isLoading}
              className='size-8 text-muted-foreground !pointer-events-auto'
              variant="outline"
              size={'icon'}
              onClick={() => retry({ headers: { 'retryMessageId': message.id } })}
            >
              <RotateCcw />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Retry</TooltipContent>
        </Tooltip>}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              disabled={vote?.isUpvoted}
              className='size-8 text-muted-foreground !pointer-events-auto'
              variant="outline"
              size={'icon'}
              onClick={async () => {
                const messageId = getMessageIdFromAnnotations(message);

                const upvote = fetch('/api/vote', {
                  method: 'PATCH',
                  body: JSON.stringify({
                    chatId,
                    messageId,
                    type: 'up',
                  }),
                });

                toast.promise(upvote, {
                  loading: 'Upvoting Response...',
                  success: () => {
                    mutate<Array<Vote>>(
                      `/api/vote?chatId=${chatId}`,
                      (currentVotes) => {
                        if (!currentVotes) return [];

                        const votesWithoutCurrent = currentVotes.filter(
                          (vote) => vote.messageId !== message.id,
                        );

                        return [
                          ...votesWithoutCurrent,
                          {
                            chatId,
                            messageId: message.id,
                            isUpvoted: true,
                          },
                        ];
                      },
                      { revalidate: false },
                    );

                    return 'Upvoted Response!';
                  },
                  error: 'Failed to upvote response.',
                });
              }}
            >
              <ThumbUpIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Upvote Response</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              className='size-8 text-muted-foreground !pointer-events-auto'
              variant="outline"
              size={'icon'}
              disabled={vote && !vote.isUpvoted}
              onClick={async () => {
                const messageId = getMessageIdFromAnnotations(message);

                const downvote = fetch('/api/vote', {
                  method: 'PATCH',
                  body: JSON.stringify({
                    chatId,
                    messageId,
                    type: 'down',
                  }),
                });

                toast.promise(downvote, {
                  loading: 'Downvoting Response...',
                  success: () => {
                    mutate<Array<Vote>>(
                      `/api/vote?chatId=${chatId}`,
                      (currentVotes) => {
                        if (!currentVotes) return [];

                        const votesWithoutCurrent = currentVotes.filter(
                          (vote) => vote.messageId !== message.id,
                        );

                        return [
                          ...votesWithoutCurrent,
                          {
                            chatId,
                            messageId: message.id,
                            isUpvoted: false,
                          },
                        ];
                      },
                      { revalidate: false },
                    );

                    return 'Downvoted Response!';
                  },
                  error: 'Failed to downvote response.',
                });
              }}
            >
              <ThumbDownIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Downvote Response</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              className='size-8 text-muted-foreground'
              variant="outline"
              size={'icon'}
              onClick={async () => {
                await copyToClipboard(message.content as string);
                toast.success('Copied to clipboard!');
              }}
            >
              <Info />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{knowledgeBases && knowledgeBases.length ?
          <div>
            <p className='font-bold'>Knowledge base{knowledgeBases.length > 1 ? 's' : ''}</p>
            <p className='font-extralight'>{knowledgeBases.join(', ')}</p>
          </div>
             : 'No additional info'}</TooltipContent>
        </Tooltip>

      </div>
    </TooltipProvider>
  );
}
// Knowledge bases
  // Philosophy, RP
// Settings
  // Special
    // Emoji mode
    // Pirate mode
  // Instructions
    // Custom background
    // Custom base
  // Academia
    // APA/Custom/Default etc style
  // Advanced
    // Temperature: 0.5
    // Max tokens: 3500
  

