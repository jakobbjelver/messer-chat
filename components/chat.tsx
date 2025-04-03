'use client';

import type { Attachment, ChatRequestOptions, JSONValue, LanguageModelUsage } from 'ai';
import { useChat } from '@ai-sdk/react';
import React, { ReactNode, useEffect, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';

import { ChatHeader } from '@/components/chat-header';
import { ErrorMessage, PreviewMessage, ThinkingMessage } from '@/components/message';
import { useScrollToBottom } from '@/hooks/use-scroll-to-bottom';
import { Message, type Vote } from '@/lib/db/schema';
import { cn, convertToUIMessages, fetcher, generateUUID, getKey, getValueFromMessageData, mapStreamingDataToMessages } from '@/lib/utils';
import { MultimodalInput } from './multimodal-input';
import { Overview } from './overview';
import { useRouter } from 'next/navigation';
import { unstable_serialize } from 'swr/infinite';
import useStopwatch from '@/hooks/use-stopwatch';
import { ArrowDownIcon, ArrowUp01Icon, ArrowUpIcon } from 'lucide-react';
import { Button } from './ui/button';
import { ChatTool, UISettings } from '@/types';
import { useReadLocalStorage } from 'usehooks-ts';
import { getSettings } from '@/app/(chat)/actions';

export function Chat({
  id,
  dataMessages,
  selectedModelId,
}: {
  id: string;
  dataMessages: Array<Message>;
  selectedModelId: string;
}) {

  const initialMessages = convertToUIMessages(dataMessages)

  const router = useRouter();

  const { mutate } = useSWRConfig()

  const chatTools = useReadLocalStorage('chat-tools') as ChatTool[] || []
  const selectedKnowledgeBaseIds = useReadLocalStorage('knowledge-base-ids') as string[] || []
  const {
    data: settings,
  } = useSWR<UISettings | null>(`/settings`, getSettings, {
    revalidateOnFocus: false,
  });

  const isIncognitoMode = settings?.advanced?.specialModes?.isIncognito

  const {
    messages,
    setMessages,
    handleSubmit,
    input,
    reload,
    setInput,
    append,
    status,
    stop,
    error,
    data: streamingData,
    setData
  } = useChat({
    body: { id, modelId: selectedModelId, selectedKnowledgeBaseIds, chatTools },
    initialMessages,
    experimental_throttle: 100,
    sendExtraMessageFields: true,
    generateId: generateUUID,
    maxSteps: 3,
    onFinish: () => {
      mutate(
        unstable_serialize(getKey)
      );
      !isIncognitoMode && router.replace(`/chat/${id}`);
    },
  });

  const { data: votes } = useSWR<Array<Vote>>(
    `/api/vote?chatId=${id}`,
    fetcher,
    {
      revalidateOnFocus: false,
    }
  );

  // Clear messages if error on first render (to be able to navigate to / when no id is present)
  useEffect(() => {
    if (error || messages.length === 1 && !isLoading) {
      setMessages([])
    }
  }, []);

  const isLoading = status === 'streaming' || status === 'submitted';

  const { time: stopwatchTime } = useStopwatch(isLoading);

  const [messagesContainerRef, messagesEndRef, isScrolledUp] = useScrollToBottom<HTMLDivElement>(isLoading) as [React.RefObject<HTMLDivElement>, React.RefObject<HTMLDivElement>, boolean];

  const [attachments, setAttachments] = useState<Array<Attachment>>([]);

  // If chat is not loaded from db, get from streaming data
  setMessages(mapStreamingDataToMessages(streamingData, messages))

  let usageData: JSONValue | undefined = undefined

  // This is not perfect but it works
  if (isLoading && (messages.at(-3)?.data || streamingData?.at(-3))) { // When loading, present the last known usage data (last system message that is not streaming)
    usageData = messages.at(-3)?.data || streamingData?.at(-3)
  } else if (messages.at(-1)?.data) {
    usageData = messages.at(-1)?.data // Else try the last system message
  } else if (streamingData && streamingData[0]) { // When fresh data exists, use that
    usageData = streamingData[0]
  }

  const usage = getValueFromMessageData(usageData, 'usage') as LanguageModelUsage

  console.log("CHAT DATA: ", streamingData)

  return (
    <div className="relative flex flex-col min-w-0 h-dvh bg-background max-w-full">
      <ChatHeader
        chatId={messages.length ? id : undefined} // ID will always exist (pre-generated)
        selectedModelId={selectedModelId}
        selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
        usage={usage} />
      <div className={cn('h-4 bg-gradient-to-b from-background self-center to-transparent z-40 w-full max-w-full', messages.length !== 0 && 'md:max-w-3xl')} />
      <div
        ref={messagesContainerRef}
        className={cn("flex flex-col min-w-0 gap-6 flex-1 overflow-y-scroll pt-4 -mt-4 -mb-4", attachments.length > 0 ? 'pb-12' : 'pb-0', messages.length === 0 && 'overflow-hidden')} // Add some padding to absolute attachments
      >

        {messages.length === 0 && <Overview />}

        {messages.map((message, index, arr) => {
          const isLastMessage = arr.length - 1 === index;
          const lastUserMessage = [...arr].reverse().find(msg => msg.role === 'user');
          const isLastUserMessage = message.id === lastUserMessage?.id;
          const isUserMessage = message.role === 'user';

          return (
            <ErrorBoundary key={message.id} retry={reload}>
              <PreviewMessage
                chatId={id}
                message={message}
                setMessages={setMessages}
                isLoading={isLoading && isLastMessage}
                vote={
                  votes
                    ? votes.find((vote) => vote.messageId === message.id)
                    : undefined
                }
                retry={isLastMessage || isLastUserMessage ? reload : null}
                time={isLastMessage && !isUserMessage ? stopwatchTime : null}
              />
            </ErrorBoundary>
          )
        })}

        {isLoading &&
          messages.length > 0 &&
          messages[messages.length - 1].role === 'user' && (
            <ThinkingMessage time={stopwatchTime} />
          )}

        {/** 
         * If last message is from user and chat is not loading - also a kind of error
         * Happens when last message is error and user refreshes the chat
        */}
        {(error || (messages.length > 0 && messages[messages.length - 1].role === 'user' && !isLoading)) && (
          <ErrorMessage error={error} retry={reload} />
        )}

        {messages.length !== 0 && <div
          ref={messagesEndRef}
          className="shrink-0 min-w-[24px] min-h-[24px]"
        />}

      </div>
      <div className={cn('h-4 bg-gradient-to-t from-background to-transparent z-40 w-full self-center max-w-full', messages.length !== 0 && 'md:max-w-3xl')} />

      <form className={cn(
        "flex w-full md:max-w-3xl z-[45] md:px-5 px-2 md:pb-5 pb-2",
        messages.length === 0 ? 'absolute -translate-x-1/2 left-1/2 md:-translate-y-1/2 md:top-1/2 md:mt-[5rem] md:bottom-auto bottom-0' : 'mx-auto',
      )}>
        <MultimodalInput
          chatId={id}
          input={input}
          setInput={setInput}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
          stop={stop}
          attachments={attachments}
          setAttachments={setAttachments}
          messages={messages}
          setData={setData}
          append={append}
          selectedModelId={selectedModelId}
        />
      </form>

      <Button
        className={cn(
          'absolute bottom-36 left-1/2 -translate-x-1/2 rounded-full shadow-sm z-50 pointer-events-none opacity-0 transition-opacity duration-200',
          isScrolledUp && 'opacity-100 pointer-events-auto'
        )}
        size={'icon'}
        variant={'outline'}
        onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })}>
        <ArrowDownIcon />
      </Button>
    </div>
  );
}

// For client side errors in message
interface ErrorBoundaryProps {
  children: ReactNode;
  retry: (chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined>
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught in ErrorBoundary:", error, errorInfo);
    return { error: error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorMessage error={new Error("Could not render message")} retry={this.props.retry} />
      );
    }

    return this.props.children;
  }
}
