import type { ChatRequestOptions, Message } from 'ai';
import { toast } from 'sonner';
import { useSWRConfig } from 'swr';
import { useCopyToClipboard } from 'usehooks-ts';

import type { Vote } from '@/lib/db/schema';
import { getMessageIdFromAnnotations, getValueFromMessageData, parseSettings } from '@/lib/utils';

import { ThumbDownIcon, ThumbUpIcon } from './icons';
import { Button } from './ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { Info, RotateCcw } from 'lucide-react';
import { CopyButton } from './copy-button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ParsedSettings, UISettings } from '@/types';
import { isEmpty } from 'lodash';
import { useRef } from 'react';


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
  const ref = useRef(null)

  if (isLoading) return null;
  if (message.role === 'user') return null;
  if (message.toolInvocations && message.toolInvocations.length > 0)
    return null;

  const knowledgeBases = getValueFromMessageData(message.data, 'knowledgeBases') as string[] | undefined
  const settingsString = getValueFromMessageData(message.data, 'settings') as string | undefined
  let parsedSettings: ParsedSettings = {};

  try {
    const settings = settingsString && JSON.parse(settingsString) as UISettings
    parsedSettings = settings ? parseSettings(settings) : {}
  } catch (error) {
    console.error("Failed to JSON parse settings message details")
  }


  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-row gap-1" ref={ref}>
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

        {(knowledgeBases && knowledgeBases.length) || !isEmpty(parsedSettings) ? <Popover>
          <PopoverTrigger asChild>
            <Button
              className='size-8 text-muted-foreground'
              variant="outline"
              size={'icon'}
            >
              <Info />
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-fit max-w-sm z-[10] text-sm' side='top'>
            <>
              {(knowledgeBases && knowledgeBases.length) ? <div className='mb-2'>
                <p className='font-bold text-sm'>Knowledge base{(knowledgeBases.length) !== 1 ? 's' : ''}</p>
                <p className='font-extralight text-sm'>{knowledgeBases.join(', ')}</p>
              </div> : null}
              {!isEmpty(parsedSettings) && <div className='space-y-2'>
                {Object.entries(parsedSettings).map(([category, items]) => (
                  !isEmpty(items) && <div key={category}>
                    <h2 className='font-bold text-sm'>{category}</h2>
                    {Object.entries(items).map(([key, value]) => (
                      <p key={key} className='text-sm'>
                        <span className='font-normal'>{key}:</span><span className='font-extralight'> {typeof value === 'boolean' ? (value ? 'Enabled' : 'Disabled') : value}</span>
                      </p>
                    ))}
                  </div>
                ))}
              </div>}
            </>
          </PopoverContent>
        </Popover> 
        : null}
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


