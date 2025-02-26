'use client';

import type { Attachment, Message } from 'ai';
import { CoinsIcon, FileIcon, LibraryBigIcon, SearchIcon, TimerIcon, ZapIcon } from 'lucide-react';
import _ from 'lodash';
import { formatRelative } from 'date-fns';
import { cn, getValueFromMessageData } from '@/lib/utils';
import { GoogleGenerativeAIProviderMetadata } from '@ai-sdk/google';
import React from 'react';
import useStopwatch from '@/hooks/use-stopwatch';
import { ChatTool, ChatToolTypes } from '@/types';

type GoogleGenerativeAIGroundingMetadata = GoogleGenerativeAIProviderMetadata['groundingMetadata'];

export const MessageDetails = ({
    message,
    time
}: {
    message: Message | undefined;
    time: string | null
}) => {

    const relativeFormat = formatRelative(message?.createdAt || new Date(), new Date())
    const date = message?.createdAt ? relativeFormat[0].toUpperCase() + relativeFormat.substring(1) : 'No date'
    const knowledgeBases = getValueFromMessageData(message?.data, 'knowledgeBases') as string[] | undefined
    const webSearch = getValueFromMessageData(message?.data, 'webSearch') as GoogleGenerativeAIGroundingMetadata | Object | undefined
    const timeToRespond = getValueFromMessageData(message?.data, 'timeToRespond') as string | undefined
    const modelData = getValueFromMessageData(message?.data, 'model')
    const chatTools = getValueFromMessageData(message?.data, 'chatTools') as ChatTool[] | undefined

    // Used to be just label, now also with ID
    const model = typeof modelData === 'string' ? modelData as string : (modelData as { label: string, id: string } | undefined)?.label ?? ''

    const initialAttachments = getValueFromMessageData(message?.data, 'fileAttachments') as Array<Attachment> || []

    const attachments = message?.experimental_attachments || initialAttachments

    const knowledgeBasesText =
        knowledgeBases && knowledgeBases.length !== 0 &&
        `${knowledgeBases[0].substring(0, 20)}${knowledgeBases[0].length > 20 ? '...' : ''}
      ${knowledgeBases.length > 1 ? ` and ${knowledgeBases.length - 1} more` : ''}
    `

    const isLoading = !!time

    const messageDetails = [
        {
            text: !isLoading ? <p>{date}</p> : null
        },
        {
            text: model && !isLoading ? <p>{model}</p> : null
        },
        {
            icon: TimerIcon,
            text: <span className='font-mono tracking-tighter ml-[1px] inline-flex items-center gap-1'>
                <p>{(time || timeToRespond)?.split(' ')[0]}</p>
                <p>{(time || timeToRespond)?.split(' ')[1]}</p> {/* Just an annoying design fix */}
            </span>
        },
        {
            icon: SearchIcon,
            text: webSearch ? <p>Searched</p> : null
        },
        {
            icon: chatTools?.includes(ChatToolTypes.TURBO) ? ZapIcon : CoinsIcon,
            text: !isLoading && chatTools?.includes(ChatToolTypes.TURBO) ? <p>Turbo</p> : !isLoading && chatTools?.includes(ChatToolTypes.PRICE) ? <p>Price</p> : null
        },
        {
            icon: LibraryBigIcon,
            text: !isLoading ? knowledgeBasesText || '' : null
        },
        {
            icon: FileIcon,
            text: attachments.length ? <p>{attachments.length} attachment{attachments.length > 1 ? 's' : ''}</p> : null
        }
    ]

    // For tools thinking
    if (!time && !message?.createdAt) return null

    const validDetails = messageDetails.filter(detail => detail.text);

    return (
        <span className='flex flex-wrap gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 text-muted-foreground text-xs'>
            {validDetails.map((detail, index) => (
                <React.Fragment key={index}>
                    <span className='flex flex-row items-center gap-0.5'>
                        {detail.icon && <detail.icon size={11} />}
                        {detail.text}
                    </span>
                    {index < validDetails.length - 1 && '•'}
                </React.Fragment>
            ))}
        </span>
    );
};