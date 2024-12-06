'use client';

import type { Attachment, LanguageModelUsage } from 'ai';
import { useChat } from 'ai/react';
import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { useWindowSize } from 'usehooks-ts';

import { ChatHeader } from '@/components/chat-header';
import { ErrorMessage, PreviewMessage, ThinkingMessage } from '@/components/message';
import { useScrollToBottom } from '@/components/use-scroll-to-bottom';
import { Message, message, type Vote } from '@/lib/db/schema';
import { convertToUIMessages, fetcher, getUsageFromMessages, getUsageFromStreamingData } from '@/lib/utils';
import { MultimodalInput } from './multimodal-input';
import { Overview } from './overview';
import { JSONValue } from 'postgres';

export function Chat({
  id,
  dataMessages,
  selectedModelId,
  selectedKnowledgeBaseIds
}: {
  id: string;
  dataMessages: Array<Message>;
  selectedModelId: string;
  selectedKnowledgeBaseIds: string[] | []
}) {
  const { mutate } = useSWRConfig();

  const initialMessages = convertToUIMessages(dataMessages)

  const {
    messages,
    setMessages,
    handleSubmit,
    input,
    reload,
    setInput,
    append,
    isLoading,
    stop,
    error,
    data: streamingData,
  } = useChat({
    body: { id, modelId: selectedModelId, selectedKnowledgeBaseIds },
    initialMessages,
    maxSteps: 3,
    onFinish: (_, options) => {
      mutate('/api/history');
      window.history.replaceState({}, '', `/chat/${id}`);
    },
  });

  const { data: votes } = useSWR<Array<Vote>>(
    `/api/vote?chatId=${id}`,
    fetcher,
    {
      revalidateOnFocus: false,
    }
  );

  const [messagesContainerRef, messagesEndRef] = useScrollToBottom<HTMLDivElement>(isLoading);

  const [attachments, setAttachments] = useState<Array<Attachment>>([]);

  console.log("messages", dataMessages)

  // If chat is not loaded from db, get from streaming data
  const usage = getUsageFromMessages(dataMessages) || getUsageFromStreamingData(streamingData)

  console.log("streamingData", streamingData)

  return (
    <div className="relative flex flex-col min-w-0 h-dvh bg-background">
      <ChatHeader
        selectedModelId={selectedModelId}
        selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
        usage={usage} />
      <div className='h-4 bg-gradient-to-b from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
      <div
        ref={messagesContainerRef}
        className="flex flex-col min-w-0 gap-6 flex-1 overflow-y-scroll pt-4 pb-4 -mt-4 -mb-4"
      >
        {messages.length === 0 && <Overview />}

        {messages.map((message, index) => (
          <PreviewMessage
            key={message.id}
            chatId={id}
            message={message}
            isLoading={isLoading && messages.length - 1 === index}
            vote={
              votes
                ? votes.find((vote) => vote.messageId === message.id)
                : undefined
            }
            retry={messages.length - 1 === index ? reload : null}
          />
        ))}

        {isLoading &&
          messages.length > 0 &&
          messages[messages.length - 1].role === 'user' && (
            <ThinkingMessage />
          )}

        {/* Last message is from user? Also a sort of error */}
        {(error || (messages.length > 0 && messages[messages.length - 1].role === 'user' && !isLoading)) && (
          <ErrorMessage error={error} retry={reload} />
        )}

        <div
          ref={messagesEndRef}
          className="shrink-0 min-w-[24px] min-h-[24px]"
        />

      </div>
      <div className='h-4 bg-gradient-to-t from-background to-transparent z-10 w-full self-center md:max-w-3xl max-w-full' />

      <form className="flex mx-auto px-4 bg-background pb-4 md:pb-6 gap-2 w-full md:max-w-3xl z-20">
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
          setMessages={setMessages}
          append={append}
        />
      </form>
    </div>
  );
}
