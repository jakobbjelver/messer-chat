import type { ChatRequestOptions, Message } from 'ai';
import { toast } from 'sonner';
import { useSWRConfig } from 'swr';
import { useCopyToClipboard } from 'usehooks-ts';

import type { Vote } from '@/lib/db/schema';
import { getMessageIdFromAnnotations, getValueFromMessageData } from '@/lib/utils';

import { ThumbDownIcon, ThumbUpIcon } from './icons';
import { Button } from './ui/button';
import {
  BetterTooltip,
} from './ui/tooltip';
import { ArrowUpIcon, Info, PenBoxIcon, RotateCcw, XIcon } from 'lucide-react';
import { CopyButton } from './copy-button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ParsedSettings, UISettings } from '@/types';
import { isEmpty } from 'lodash';
import { useRef } from 'react';
import useHotkeys from '@/hooks/use-hotkeys';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import { GoogleGenerativeAIProviderMetadata } from '@ai-sdk/google';

type GoogleGenerativeAIGroundingMetadata = GoogleGenerativeAIProviderMetadata['groundingMetadata'];

export function AssistantMessageActions({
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
  const ref = useRef(null)

  const handleRetry = () => {
    const messageId = getMessageIdFromAnnotations(message); // get the DB message id

    retry && retry({ headers: { 'retryMessageId': messageId } })
  }

  const hotkeys = {
    [Hotkeys.RETRY_MESSAGE]: handleRetry,
  };

  useHotkeys(hotkeys);

  if (isLoading) return null;
  if (message.toolInvocations && message.toolInvocations.length > 0)
    return null;

  const knowledgeBases = getValueFromMessageData(message.data, 'knowledgeBases') as string[] | undefined
  const settingsString = getValueFromMessageData(message.data, 'settings') as string | undefined
  const webSearch = getValueFromMessageData(message?.data, 'webSearch') as GoogleGenerativeAIGroundingMetadata | Object | undefined

  let parsedSettings: ParsedSettings = {};

  try {
    parsedSettings = settingsString && JSON.parse(settingsString) as ParsedSettings || {}

    console.log("Object.values(Object.values(parsedSettings))", Object.values(Object.values(Object.values(parsedSettings))))

    // Prevents deprecated behaviour where settings were parsed on client (now server)
    if (Object.values(parsedSettings).flatMap(obj => Object.values(obj)).some(value => typeof value === 'object')) {
      // At least one end value IS an object
      parsedSettings = {}
    }

  } catch (error) {
    console.error("Failed to JSON parse settings message details: ", error)
  }

  console.log("parsedSettings", parsedSettings)

  return (
    <div className="flex flex-row gap-1" ref={ref}>
      <CopyButton content={message.content} />

      {retry &&
        <BetterTooltip content="Retry">
          <Button
            disabled={isLoading}
            className='size-8 text-muted-foreground !pointer-events-auto'
            variant="outline"
            size={'icon'}
            onClick={handleRetry}
          >
            <RotateCcw />
          </Button>
        </BetterTooltip>}

      <BetterTooltip content={'Upvote response'}>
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
              loading: 'Upvoting response...',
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

                return 'Upvoted response';
              },
              error: 'Failed to upvote response.',
            });
          }}
        >
          <ThumbUpIcon />
        </Button>
      </BetterTooltip>

      <BetterTooltip content="Downvote response">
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
              loading: 'Downvoting response...',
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

                return 'Downvoted response';
              },
              error: 'Failed to downvote response.',
            });
          }}
        >
          <ThumbDownIcon />
        </Button>
      </BetterTooltip>

      {(knowledgeBases && knowledgeBases.length) || !isEmpty(parsedSettings) || (webSearch && "webSearchQueries" in webSearch) ? <Popover>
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

            {/* Currently only able to show details about Gemini search grounding */}
            {webSearch && "webSearchQueries" in webSearch ? <div className='mb-2'>
              <p className='font-bold text-sm'>Web search</p>
              <p className='font-extralight text-sm'>Looked for {webSearch.webSearchQueries?.map(query => `'${query}'`).join(', ')}</p>
            </div> : null}
            {!isEmpty(parsedSettings) && <div className='space-y-2'>
              {Object.entries(parsedSettings).map(([category, items]) => (
                !isEmpty(items) && <div key={category}>
                  <h2 className='font-bold text-sm'>{category}</h2>
                  {Object.entries(items).map(([key, value]) => (
                    <p key={key} className='text-sm'>
                      <span className='font-normal'>{key}: </span>
                      <span className='font-extralight'>
                        {typeof value === 'boolean' ? (value ? 'Enabled' : 'Disabled') : value?.toString()}
                      </span>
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
  );
}

export function UserMessageActions({
  message,
  isLoading,
  setEditing,
  isEditing,
  onEdit,
}: {
  message: Message;
  isLoading: boolean;
  setEditing: ((isEditing: boolean) => void),
  isEditing: boolean
  onEdit: (() => void) | null
}) {
  const ref = useRef(null)

  const hotkeys = {
    [Hotkeys.EDIT_MESSAGE]: () => setEditing(!isEditing),
  };

  useHotkeys(hotkeys);

  if (isLoading) return null;

  return (
    <div className="flex flex-row-reverse gap-1 absolute -right-4 -bottom-12" ref={ref}>
      {!isEditing ?
        <CopyButton content={message.content} />
        :
        <BetterTooltip content="Cancel">
          <Button
            disabled={isLoading}
            className='size-8 text-muted-foreground !pointer-events-auto'
            variant="outline"
            size={'icon'}
            onClick={() => setEditing(false)}
          >
            <XIcon />
          </Button>
        </BetterTooltip>}

      {onEdit && <BetterTooltip content={!isEditing ? "Edit" : "Send"}>
        <Button
          disabled={isLoading}
          className='size-8 text-muted-foreground !pointer-events-auto'
          variant="outline"
          size={'icon'}
          onClick={!isEditing ? () => setEditing(true) : () => onEdit()}
        >
          {!isEditing ? <PenBoxIcon /> : <ArrowUpIcon />}
        </Button>
      </BetterTooltip>}
    </div>
  );
}


