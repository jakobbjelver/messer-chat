'use client';

import type { Attachment, ChatRequestOptions, Message } from 'ai';
import cx from 'classnames';
import { motion } from 'framer-motion';

import type { Vote } from '@/lib/db/schema';

import { LoaderIcon, SparklesIcon } from './icons';
import { Markdown } from './markdown';
import { MessageActions } from './message-actions';
import { PreviewAttachment } from './preview-attachment';
import { Calculate } from './tools/calculate';
import { Search } from './tools/search';
import { Browse } from './tools/browse';
import { Card, CardDescription, CardFooter, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { AlertCircle, Brain, BrainCircuit, BrainCircuitIcon, Clock, ClockIcon, LibraryBig, LibraryBigIcon, RotateCcw, SearchIcon, TimerIcon } from 'lucide-react';
import _ from 'lodash';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { CallStackFormatter } from './callstack-formater';
import { formatRelative } from 'date-fns';
import { getValueFromMessageData } from '@/lib/utils';
import { Encyclopedia } from './tools/encyclopedia';
import { GoogleGenerativeAIProviderMetadata } from '@ai-sdk/google';
import React from 'react';

type GoogleGenerativeAIGroundingMetadata = GoogleGenerativeAIProviderMetadata['groundingMetadata'];

export const PreviewMessage = ({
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
}) => {

  const relativeFormat = formatRelative(message.createdAt || new Date(), new Date())
  const date = message.createdAt ? relativeFormat[0].toUpperCase() + relativeFormat.substring(1) : 'No date'
  const knowledgeBases = getValueFromMessageData(message.data, 'knowledgeBases') as string[] | undefined
  const searchGrounding = getValueFromMessageData(message.data, 'searchGrounding') as GoogleGenerativeAIGroundingMetadata | undefined
  const timeToRespond = getValueFromMessageData(message.data, 'timeToRespond') as string | undefined
  const model = getValueFromMessageData(message.data, 'model') as string

  const initialAttachments = getValueFromMessageData(message.data, 'fileAttachments') as Array<Attachment> || [] 

  const attachments = message.experimental_attachments || initialAttachments

  const knowledgeBasesText =
    knowledgeBases && knowledgeBases.length !== 0 &&
    `${knowledgeBases[0].substring(0, 10)}${knowledgeBases[0].length > 10 ? '...' : ''}
      ${knowledgeBases.length > 1 ? ` and ${knowledgeBases.length - 1} more` : ''}
    `
  const messageDetails = [
    {
      text: date
    },
    {
      text: model
    },
    {
      icon: TimerIcon,
      text: timeToRespond
    },
    {
      icon: SearchIcon,
      text: !_.isEmpty(searchGrounding) ? 'Searched' : ''
    },
    {
      icon: LibraryBigIcon,
      text: knowledgeBasesText || ''
    }
  ]

  return (
    <motion.div
      className="w-full mx-auto md:max-w-3xl max-w-full px-4 group/message group"
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      data-role={message.role}
    >
      <div
        className={cx(
          'group-data-[role=user]/message:bg-primary group-data-[role=user]/message:selection:bg-primary-foreground group-data-[role=user]/message:selection:text-primary group-data-[role=user]/message:text-primary-foreground flex gap-4 group-data-[role=user]/message:px-4 w-full group-data-[role=user]/message:w-fit group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl group-data-[role=user]/message:py-2 rounded-s-3xl rounded-tr-3xl rounded-br-sm',
        )}
      >
        {message.role === 'assistant' && (
          <div className="size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border -mt-1">
            <SparklesIcon size={14} />
          </div>
        )}
        <div className="flex flex-col gap-2 max-w-[70dvw] md:max-w-[700px] text-wrap overflow-hidden">
          {message.content && (
            <div className="flex flex-col gap-4">
              <Markdown>{(message.content + (isLoading && message.role !== 'user' ? ' **@@DOT@@**' : '')) as string}</Markdown>
            </div>
          )}

          {message.toolInvocations && message.toolInvocations.length > 0 && (
            <div className="flex flex-col gap-4">
              {message.toolInvocations.map((toolInvocation) => {
                const { toolName, toolCallId, state, args } = toolInvocation;

                console.log("toolName", toolName)

                if (state === 'result') {
                  const { result } = toolInvocation;

                  return (
                    <div key={toolCallId}>
                      {toolName === 'calculate' ? (
                        <Calculate content={result} />
                      ) : toolName === 'bing_web_search' ? (
                        <Search content={result} />
                      ) :
                        toolName === 'browse' ? (
                          <Browse content={result} />
                        ) :
                          toolName === 'wikipedia' ? (
                            <Encyclopedia content={result} />
                          )
                            : (
                              <pre>{JSON.stringify(result, null, 2)}</pre>
                            )}
                    </div>
                  );
                }
                return (
                  <div
                    key={toolCallId}
                  >
                    {toolName === 'calculate' ? (
                      <Calculate />
                    ) : toolName === 'bing_web_search' ? (
                      <Search />
                    ) :
                      toolName === 'browse' ? (
                        <Browse />
                      ) :
                        toolName === 'wikipedia' ? (
                          <Encyclopedia />
                        )
                          : null}
                  </div>
                );
              })}
            </div>
          )}

          {attachments && attachments.length > 0 && (
            <div className="flex flex-row gap-1 pb-2">
              {attachments.map((attachment, index) => (
                <PreviewAttachment
                  key={index}
                  attachment={attachment}
                  inMessage={true}
                />
              ))}
            </div>
          )}

          <MessageActions
            key={`action-${message.id}`}
            chatId={chatId}
            message={message}
            vote={vote}
            isLoading={isLoading}
            retry={retry}
          />

          {message.role === 'assistant' && (
            <span className='flex flex-row flex-wrap gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 text-muted-foreground text-xs'>
              {messageDetails.map((detail, index) => (
                <React.Fragment key={index}>
                  {index > 0 && detail.text && '•'}
                  {detail.text && <span className='flex flex-row items-center gap-0.5'>
                    {detail.icon && <detail.icon size={11} />}
                    <p>{detail.text}</p>
                  </span>}
                </React.Fragment>
              ))}
            </span>)}
        </div>
      </div>
    </motion.div>
  );
};

export const ThinkingMessage = ({ children }: { children?: React.ReactNode }) => {
  const role = 'assistant';

  return (
    <motion.div
      className="w-full mx-auto max-w-3xl group/message"
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1, transition: { delay: 0.33 } }}
      data-role={role}
    >
      <div
        className={cx(
          'flex gap-4 group-data-[role=user]/message:px-3 w-full group-data-[role=user]/message:w-fit group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl group-data-[role=user]/message:py-2 rounded-xl',
          {
            'group-data-[role=user]/message:bg-muted': true,
          },
        )}
      >
        {!children && <div className="ml-4 size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border -mt-1">
          <SparklesIcon size={14} />
        </div>}

        <div className="flex flex-row items-center gap-1.5 text-muted-foreground relative pr-6">
          {children || 'Thinking'}
          <div className="animate-spin absolute text-zinc-500 top-1.5 right-0">
            <LoaderIcon />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const ErrorMessage = ({ error, retry }: { error: Error | undefined, retry: (chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined> }) => {
  const role = 'assistant';

  console.log("Error: ", error)

  return (
    <motion.div
      className="w-full mx-auto md:max-w-3xl max-w-full group/message"
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      data-role={role}
    >
      <div
        className={cx(
          'group-data-[role=user]/message:bg-primary group-data-[role=user]/message:selection:bg-primary-foreground group-data-[role=user]/message:selection:text-primary group-data-[role=user]/message:text-primary-foreground flex gap-4 group-data-[role=user]/message:px-4 w-full group-data-[role=user]/message:w-fit group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl group-data-[role=user]/message:py-2 rounded-s-3xl rounded-tr-3xl rounded-br-sm',
          {
            'group-data-[role=user]/message:bg-muted': true,
          },
        )}
      >
        {<div className="relative ml-4 size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border -mt-1">
          <SparklesIcon size={14} />
          <span className='absolute size-2 bg-destructive rounded-full bottom-0 right-0' />
        </div>}


        <Card className='md:min-w-72 max-w-xs md:max-w-xl w-full md:w-fit'>
          <CardHeader className='pb-3 font-bold flex flex-row gap-3 items-center'>
            <AlertCircle className='text-destructive' />
            {error?.name || 'Something went wrong'}
          </CardHeader>
          <CardDescription className='px-6 py-2 w-full text-base flex md:flex-row flex-col md:items-center items-end justify-between gap-4 md:gap-0'>
           <p className='text-left w-full'>{error?.message || 'An unknown error occured'}</p> 
            <Button className='ml-5'
              onClick={() => retry({ headers: { 'retryMessageId': 'null' } })}
              variant={'secondary'}
            >
              <RotateCcw />
              Retry
            </Button>
          </CardDescription>
          <CardFooter>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-sm w-full">Details</AccordionTrigger>
                <AccordionContent>
                  <CallStackFormatter callStack={error?.stack || 'No call stack available'} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardFooter>
        </Card>
      </div>
    </motion.div>
  );
};


