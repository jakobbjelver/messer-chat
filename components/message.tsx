'use client';

import type { Attachment, ChatRequestOptions, Message } from 'ai';
import cx from 'classnames';
import { motion } from 'framer-motion';
import { AnimatePresence } from 'framer-motion';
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
import { AlertCircle, ChevronDownIcon, ChevronUp, ChevronUpIcon, RotateCcw } from 'lucide-react';
import _ from 'lodash';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { CallStackFormatter } from './callstack-formater';
import { formatRelative } from 'date-fns';
import { cn, getValueFromMessageData } from '@/lib/utils';
import { Encyclopedia } from './tools/encyclopedia';
import React, { useState } from 'react';
import { MessageDetails } from './message-details';

export const DOT = '\n :::dot \n ‣ \n :::'
export const THINK_START = ':::think\n '
export const THINK_END = ' \n :::'

export const PreviewMessage = ({
  chatId,
  message,
  vote,
  isLoading,
  retry,
  time
}: {
  chatId: string;
  message: Message;
  vote: Vote | undefined;
  isLoading: boolean;
  retry: ((chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined>) | null,
  time: string | null
}) => {

  const initialAttachments = getValueFromMessageData(message.data, 'fileAttachments') as Array<Attachment> || []

  const attachments = message.experimental_attachments || initialAttachments

  const isLastSystemMessage = !!retry

  function injectLoadingDot(content: string) {
    if (isLoading && isLastSystemMessage) {
      return content + DOT
    } else {
      return content
    }
  }

  function parseReasoningPart(content: string) {
    return content.replace('<think>', THINK_START).replace('</think>', THINK_END)
  }

  function getProcessedContent(content: string) {
    let processedContent = content

    processedContent = injectLoadingDot(processedContent)

    processedContent = parseReasoningPart(processedContent)

    return processedContent
  }

  return (
    <motion.div
      className="w-full mx-auto md:max-w-3xl max-w-full px-4 group/message group"
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      data-role={message.role}
    >
      <div
        className={cx(
          'group-data-[role=user]/message:bg-gradient-to-t from-primary-variant to-primary-alternative group-data-[role=user]/message:selection:bg-primary-foreground group-data-[role=user]/message:selection:text-primary group-data-[role=user]/message:text-primary-foreground flex gap-4 group-data-[role=user]/message:px-4 w-full group-data-[role=user]/message:w-fit group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl group-data-[role=user]/message:py-2 rounded-s-3xl rounded-tr-3xl rounded-br-sm',
        )}
      >
        {message.role === 'assistant' && (
          <div className="size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border -mt-1">
            <SparklesIcon size={14} />
          </div>
        )}
        <div className="flex flex-col gap-2 max-w-[70dvw] md:max-w-[700px] text-wrap">
          {message.content && (
            <div className="flex flex-col gap-4">
              {message.role === 'assistant' && <Markdown>{getProcessedContent(message.content)}</Markdown>}
              {message.role === 'user' && (
                <div className="relative prose prose-default text-primary-foreground">
                  <UserMessage content={message.content} />
                </div>
              )}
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
                        <Calculate content={result} time={time} />
                      ) : toolName === 'bing_web_search' ? (
                        <Search content={result} time={time} />
                      ) :
                        toolName === 'browse' ? (
                          <Browse content={result} time={time} />
                        ) :
                          toolName === 'wikipedia' ? (
                            <Encyclopedia content={result} time={time} />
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
                      <Calculate time={time} />
                    ) : toolName === 'bing_web_search' ? (
                      <Search time={time} />
                    ) :
                      toolName === 'browse' ? (
                        <Browse time={time} />
                      ) :
                        toolName === 'wikipedia' ? (
                          <Encyclopedia time={time} />
                        )
                          : null}
                  </div>
                );
              })}
            </div>
          )}

          {attachments && attachments.length > 0 && !(message.toolInvocations && message.toolInvocations.length > 0) && (
            <div className="flex flex-row flex-wrap gap-1 pb-2">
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

          {message.role === 'assistant' && !(message.toolInvocations && message.toolInvocations.length > 0) && (
            <MessageDetails
              message={message}
              time={time}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
};

export const ThinkingMessage = ({ children, time }: { children?: React.ReactNode, time: string | null }) => {
  const role = 'assistant';

  return (
    <motion.div
      className="w-full mx-auto max-w-3xl group/message group"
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
        <div className='space-y-2.5'>
          <div className="inline-flex w-full items-center gap-1.5 text-muted-foreground pr-6">
            {children || 'Thinking'}
            <span className='relative size-4'>
              <span className="animate-spin absolute">
                <LoaderIcon size={16} />
              </span>
            </span>
          </div>
          <MessageDetails
            message={undefined}
            time={time}
          />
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


        <Card className='md:min-w-72 max-w-64 md:max-w-xl w-full md:w-fit'>
          <CardHeader className='pb-3 font-bold flex flex-row gap-3 items-center'>
            <AlertCircle className='text-destructive' />
            {error?.name || 'Something went wrong'}
          </CardHeader>
          <CardDescription className='px-6 py-2 w-full text-base flex md:flex-row flex-col md:items-center items-end justify-between gap-4 md:gap-0'>
            <span className='text-left w-full overflow-hidden'>{error?.message || 'An unknown error occured'}</span>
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

const UserMessage = ({ content }: { content: string }) => {
  const [expanded, setExpanded] = useState(false);
  const charLimit = 500;
  const isLong = content.length > charLimit;
  const truncatedContent = isLong ? content.substring(0, charLimit) + "..." : content;

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };


  return (
    <div
      className={cn('transition-transform duration-500', isLong && 'p-1')}
    >
      {expanded ? content : truncatedContent}
      {isLong && (
        <p
          className='font-semibold inline-flex cursor-pointer hover:underline underline-offset-2 my-0 ml-1'
          onClick={toggleExpanded}
        >
          {expanded ? "See less" : "See more"}
        </p>
      )}
      {isLong && (
        <Button
          variant={'secondary'}
          size={'icon'}
          className='absolute -top-4 -right-6 size-8 z-50'
          onClick={toggleExpanded}
        >
          {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </Button>
      )}
    </div>
  );
};

