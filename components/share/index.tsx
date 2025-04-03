'use client';

import type { LanguageModelUsage } from 'ai';

import { ChatHeader } from '@/components/chat-header';
import { PreviewMessage } from '@/components/message';
import { useScrollToBottom } from '@/hooks/use-scroll-to-bottom';
import { Chat, Message, Share as ShareType } from '@/lib/db/schema';
import { convertToUIMessages, getValueFromMessageData, mapStreamingDataToMessages } from '@/lib/utils';
import { ShareChatHeader } from './chat-header';
import { Card } from '../ui/card';
import { LoadingButton } from '../ui/loading-button';
import { Import, XIcon } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useServerAction } from '@/hooks/use-server-action';
import { toast } from 'sonner';
import { importChatAction } from '@/app/(share)/actions';
import { models } from '@/lib/ai/models';
import { useState } from 'react';
import { Button } from '../ui/button';

export function Share({
    share,
    chat,
    dataMessages
}: {
    share: ShareType;
    chat: Chat,
    dataMessages: Array<Message>;
}) {

    const [isImportDismissed, setImportDismissed] = useState(false);

    const messages = convertToUIMessages(dataMessages)

    const [messagesContainerRef, messagesEndRef] = useScrollToBottom<HTMLDivElement>(false);

    // Chat is always loaded from db, no need for StreamingData
    const usage = getValueFromMessageData(messages[messages.length - 1]?.data, 'usage') as LanguageModelUsage
    const modelLabel = getValueFromMessageData(messages[messages.length - 1]?.data, 'model') as string
    const modelId = models.find(model => model.label = modelLabel)?.id

    const { execute: importChat, pending: isImporting } = useServerAction(importChatAction);

    const handleImportChat = async () => {
        try {
            await importChat(share.id);
            toast.success("Chat imported");
        } catch (error: any) {
            console.error("Failed to import chat:", error);
            // toast.error("Failed to import chat");
        }
    };

    return (
        <div className="relative flex flex-col min-w-0 h-dvh bg-background">
            <ShareChatHeader
                chatTitle={chat.title}
                modelId={modelId}
                usage={usage} />
            <div className='h-4 bg-gradient-to-b from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
            <div
                ref={messagesContainerRef}
                className="flex flex-col min-w-0 gap-6 flex-1 overflow-y-scroll pt-4 pb-20 -mt-4 -mb-4"
            >

                {messages.map((message, index) => (
                    <PreviewMessage
                        key={message.id}
                        chatId={chat.id}
                        message={message}
                        setMessages={null}
                        isLoading={false}
                        vote={undefined} // No vote (should disable)
                        retry={null} // No retry
                        time={null}
                    />
                ))}

                <div
                    ref={messagesEndRef}
                    className="shrink-0 min-w-[24px] min-h-[24px]"
                />

            </div>

            <div className='h-4 bg-gradient-to-t from-background to-transparent z-10 w-full self-center md:max-w-3xl max-w-full' />

            {!isImportDismissed ? <Card className='absolute bottom-0 left-1/2 -translate-x-1/2 flex md:flex-row flex-col justify-between mx-auto px-4 pt-4 bg-sidebar pb-3 md:mb-6 gap-2 w-full md:max-w-2xl z-20'>
                <div>
                    <p className='md:text-md text-sm font-semibold'>Bring a copy of this chat into your own history</p>
                    <p className='text-xs text-muted-foreground mb-2'>
                        Last updated {formatDistanceToNow(share.updatedAt)} ago on {format(share.updatedAt, 'EEEE do, LLLL yyyy')}
                    </p>
                </div>
                <div className="w-full md:w-fit flex flex-row items-center justify-around">
                    <LoadingButton onClick={handleImportChat} loading={isImporting} variant={'secondary'} size={'lg'}>
                        <Import />
                        Import
                    </LoadingButton>
                    <Button onClick={() => setImportDismissed(true)} variant={'ghost'} size={'lg'} className='ml-2'>
                        <XIcon />
                        Dismiss
                    </Button>
                </div>
            </Card>
                : <>
                    <Button onClick={() => setImportDismissed(false)} variant={'secondary'} size={'icon'} className='md:size-14 size-12 absolute md:bottom-6 bottom-5 md:right-10 right-5 z-20'>
                        <Import className='scale-125'/>
                    </Button>
                </>}
        </div>
    );
}
