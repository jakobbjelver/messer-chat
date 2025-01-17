'use client';

import type { LanguageModelUsage } from 'ai';

import { ChatHeader } from '@/components/chat-header';
import { PreviewMessage } from '@/components/message';
import { useScrollToBottom } from '@/hooks/use-scroll-to-bottom';
import { Chat, Message, Share as ShareType } from '@/lib/db/schema';
import { convertToUIMessages, getValueFromMessageData, mapStreamingDataToMessages } from '@/lib/utils';
import { ShareChatHeader } from './chat-header';

export function Share({
    share,
    chat,
    dataMessages
}: {
    share: ShareType;
    chat: Chat,
    dataMessages: Array<Message>;
}) {

    const messages = convertToUIMessages(dataMessages)

    const [messagesContainerRef, messagesEndRef] = useScrollToBottom<HTMLDivElement>(false);

    // Chat is always loaded from db, no need for StreamingData
    const usage = getValueFromMessageData(messages[messages.length - 1]?.data, 'usage') as LanguageModelUsage

    return (
        <div className="relative flex flex-col min-w-0 h-dvh bg-background">
            <ShareChatHeader
                chatTitle={chat.title}
                usage={usage} />
            <div className='h-4 bg-gradient-to-b from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
            <div
                ref={messagesContainerRef}
                className="flex flex-col min-w-0 gap-6 flex-1 overflow-y-scroll pt-4 pb-4 -mt-4 -mb-4"
            >

                {messages.map((message, index) => (
                    <PreviewMessage
                        key={message.id}
                        chatId={chat.id}
                        message={message}
                        isLoading={false}
                        vote={undefined} // No vote (should disable)
                        retry={null} // No retry
                    />
                ))}

                <div
                    ref={messagesEndRef}
                    className="shrink-0 min-w-[24px] min-h-[24px]"
                />

            </div>
            <div className='h-4 bg-gradient-to-t from-background to-transparent z-10 w-full self-center md:max-w-3xl max-w-full' />
        </div>
    );
}
