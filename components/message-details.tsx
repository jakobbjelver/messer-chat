'use client';

import type { Attachment, Message } from 'ai';
import { FileIcon, LibraryBigIcon, SearchIcon, TimerIcon } from 'lucide-react';
import _ from 'lodash';
import { formatRelative } from 'date-fns';
import { cn, getValueFromMessageData } from '@/lib/utils';
import { GoogleGenerativeAIProviderMetadata } from '@ai-sdk/google';
import React from 'react';
import useStopwatch from '@/hooks/use-stopwatch';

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
    const searchGrounding = getValueFromMessageData(message?.data, 'searchGrounding') as GoogleGenerativeAIGroundingMetadata | undefined
    const timeToRespond = getValueFromMessageData(message?.data, 'timeToRespond') as string | undefined
    const modelData = getValueFromMessageData(message?.data, 'model')

    // Used to be just label, now also with ID
    const model = typeof modelData === 'string' ? modelData as string : (modelData as {label: string, id: string} | undefined)?.label ?? ''

    const initialAttachments = getValueFromMessageData(message?.data, 'fileAttachments') as Array<Attachment> || []

    const attachments = message?.experimental_attachments || initialAttachments

    const knowledgeBasesText =
        knowledgeBases && knowledgeBases.length !== 0 &&
        `${knowledgeBases[0].substring(0, 10)}${knowledgeBases[0].length > 10 ? '...' : ''}
      ${knowledgeBases.length > 1 ? ` and ${knowledgeBases.length - 1} more` : ''}
    `

    const messageDetails = [
        {
            text: !time ? <p>{date}</p> : null
        },
        {
            text: model && !time ? <p>{model}</p> : null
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
            text: !_.isEmpty(searchGrounding) ? <p>Searched</p> : null
        },
        {
            icon: LibraryBigIcon,
            text: knowledgeBasesText || ''
        },
        {
            icon: FileIcon,
            text: attachments.length ? <p>{attachments.length} attachment{attachments.length > 1 ? 's' : ''}</p> : null
        }
    ]

    // For tools thinking
    if(!time && !message?.createdAt) return null

    return (
        <span className='flex flex-wrap gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 text-muted-foreground text-xs'>
            {messageDetails.map((detail, index) => (
                <React.Fragment key={index}>
                    {detail.text && <span className='flex flex-row items-center gap-0.5'>
                        {detail.icon && <detail.icon size={11} />}
                        {detail.text}
                    </span>}
                    {/** Only show separator if: element text exist, and next element text exist */}
                    {messageDetails[index + 1] && messageDetails[index + 1].text && detail.text && '•'}
                </React.Fragment>
            ))}
        </span>
    );
};