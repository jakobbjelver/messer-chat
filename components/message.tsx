'use client';

import type { Attachment, ChatRequestOptions, JSONValue, Message } from 'ai';
import cx from 'classnames';
import { motion } from 'framer-motion';
import { AnimatePresence } from 'framer-motion';
import type { Vote } from '@/lib/db/schema';
import { LoaderIcon, SparklesIcon } from './icons';
import { Markdown } from './markdown';
import { AssistantMessageActions, UserMessageActions } from './message-actions';
import { PreviewAttachment } from './preview-attachment';
import { Calculate } from './tools/calculate';
import { Search } from './tools/search';
import { Browse } from './tools/browse';
import { Card, CardDescription, CardFooter, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { AlertCircle, ChevronDownIcon, ChevronUp, ChevronUpIcon, LightbulbIcon, MicIcon, RotateCcw } from 'lucide-react';
import _ from 'lodash';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { CallStackFormatter } from './callstack-formater';
import { formatRelative } from 'date-fns';
import { cn, getMostRecentAssistantMessage, getValueFromMessageData } from '@/lib/utils';
import { Encyclopedia } from './tools/encyclopedia';
import React, { useEffect, useRef, useState } from 'react';
import { MessageDetails } from './message-details';
import { Textarea } from './ui/textarea';
import { BackgroundGradient } from './ui/background-gradient';

export const DOT = '\n :::dot \n ‣ \n :::'

export const PreviewMessage = ({
  chatId,
  message,
  setMessages,
  vote,
  isLoading,
  retry,
  time
}: {
  chatId: string;
  message: Message;
  setMessages: ((messages: Message[] | ((messages: Message[]) => Message[])) => void) | null;
  vote: Vote | undefined;
  isLoading: boolean;
  retry: ((chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined>) | null,
  time: string | null
}) => {

  const [isEditing, setEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);

  const initialAttachments = getValueFromMessageData(message.data, 'fileAttachments') as Array<Attachment> || []
  const isVoiceMessage = getValueFromMessageData(message.data, 'isVoiceMessage') as boolean || undefined

  const attachments = message.experimental_attachments || initialAttachments

  const isLastSystemMessage = !!retry && message.role !== 'user'

  function injectLoadingDot(content: string, isLoading: boolean) {
    if (isLoading && isLastSystemMessage) {
      return content + DOT
    } else {
      return content
    }
  }

  function getProcessedContent(content: string, isLoading: boolean) {
    let processedContent = content

    processedContent = injectLoadingDot(processedContent, isLoading)

    // Ability to add more processing here

    return processedContent
  }

  // Edits the last message and sends it
  async function onEdit() {
    setEditing(false)
    let lastAssistantMessageId: string = 'null';

    setMessages && setMessages((messages) => {
      const index = messages.findIndex((m) => m.id === message.id);
      if (index === -1) return messages;
      const newMessages = [...messages];
      newMessages[index] = { ...newMessages[index], content: editedContent };
      lastAssistantMessageId = getMostRecentAssistantMessage(messages)?.id || 'null'
      return newMessages;
    });

    retry && retry({
      headers: {
        'regenerateUserMessageId': message.id,
        'regenerateAssistantMessageId': lastAssistantMessageId
      }
    })
  }

  const isReasoning = message.parts?.some(part => part.type === 'reasoning') && !message.parts?.some(part => part.type === 'text') || false

  console.log("message: ", message)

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
          message.role === 'user' && 'mb-6' // Leave room for floating user message actions
        )}
      >
        {message.role === 'assistant' && (
          <AssistantIcon isLoading={isLoading} />
        )}
        <div className="flex flex-col gap-2 max-w-[70dvw] md:max-w-[700px] text-wrap relative">
          {message.role === 'assistant' && (
            <>
              {message.parts?.map((part, index) => {
                switch (part.type) {
                  case 'reasoning':
                    return (
                      <ReasoningMessage
                        key={index}
                        reasoning={getProcessedContent(part.reasoning, isReasoning)}
                        isLoading={isReasoning} />
                    )
                  case 'text':
                    return (
                      <Markdown key={index}>
                        {getProcessedContent(part.text, isLoading)}
                      </Markdown>
                    )
                  default:
                    console.log("Unknown part type: ", part)
                    return null
                }
              })}
            </>)}
          {message.role === 'user' && (
            <div className="relative prose prose-default text-primary-foreground">
              {isVoiceMessage && <MicIcon size={16} className='absolute text-muted-foreground -left-10 -translate-y-1/2 top-1/2' />}
              <UserMessage content={editedContent} isEditing={isEditing} setEditedContent={setEditedContent} onEdit={onEdit} />
            </div>
          )}

          {attachments && attachments.length > 0 && (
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

          {message.role !== 'user' ?
            <AssistantMessageActions
              key={`assistant-action-${message.id}`}
              chatId={chatId}
              message={message}
              setMessages={setMessages}
              vote={vote}
              isLoading={isLoading}
              retry={retry}
            />
            : <UserMessageActions
              key={`user-action-${message.id}`}
              message={message}
              setMessages={setMessages}
              isLoading={isLoading}
              isEditing={isEditing}
              setEditing={setEditing}
              onEdit={retry ? onEdit : null}
            />}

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
      className="w-full mx-auto px-4 max-w-3xl group/message group"
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1, transition: { delay: 0.33 } }}
      data-role={role}
    >
      <div
        className={cx(
          'flex gap-4 rounded-xl',
          {
            'group-data-[role=user]/message:bg-muted': true,
          },
        )}
      >
        {!children && <AssistantIcon isLoading={true} />}
        <div className='space-y-2.5'>
          <div className="inline-flex w-full items-center gap-1.5 text-muted-foreground pr-6">
            {children || <p>Thinking</p>}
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
            <span className='text-left w-full overflow-hidden line-clamp-2'>{error?.message || 'An unknown error occured'}</span>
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

const AssistantIcon = ({ isLoading }: { isLoading: boolean }) => {
  return (
    <div className="rounded-full -mt-1">
      <BackgroundGradient enabled={isLoading} className={cn("size-8 flex items-center justify-center bg-background rounded-full", !isLoading && "ring-1 ring-border shrink-1")} containerClassName='p-[1px]'>
        <SparklesIcon size={16} />
      </BackgroundGradient>
    </div>
  )
}


const UserMessage = ({ content, isEditing, setEditedContent, onEdit }: { content: string, isEditing: boolean, setEditedContent: (content: string) => void, onEdit: () => void }) => {
  const [expanded, setExpanded] = useState(false);
  const charLimit = 500;
  const isLong = content.length > charLimit;
  const truncatedContent = isLong ? content.substring(0, charLimit) + "..." : content;

  const messageRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  //Adjust height on mount, so we do not cut off any text.
  useEffect(() => {
    if (textareaRef.current) {
      adjustHeight();
    }
  }, [isEditing]);

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };


  if (isEditing) {
    return (
      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(event) => {
          setEditedContent(event.target.value);
        }}
        rows={1}
        autoFocus
        className="border-0 resize-none text-base w-[70dvw] md:w-[640px] -mx-2 !rounded-s-2xl rounded-tr-2xl !ring-0"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            onEdit();
          }
        }}
      />
    );
  }

  return (
    <div
      ref={messageRef}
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
          className='absolute -top-4 -right-6 size-8 z-50 opacity-75 !hover:opacity-100 !active:opacity-100 !focus-visible:opacity-100 transition-opacity duration-200'
          onClick={toggleExpanded}
        >
          {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </Button>
      )}
    </div>
  );
};

const ReasoningMessage = ({ reasoning, isLoading }: { reasoning: string, isLoading: boolean }) => {

  if (!reasoning || reasoning.replace(/\s/g, "") === '') return null

  return (
    <Accordion type="single" defaultValue={isLoading ? "reasoning" : undefined} collapsible className="w-[70dvw] md:w-[700px]">
      <AccordionItem value="reasoning" className="w-full">
        <AccordionTrigger showArrow={!isLoading} className={cn('hover:no-underline font-normal w-full pt-0 gap-1.5 justify-start', isLoading && 'gap-0 text-muted-foreground')}>
          Reasoning
          {isLoading && <span className='relative size-4'>
            <span className="animate-spin absolute">
              <LoaderIcon size={16} />
            </span>
          </span>}
        </AccordionTrigger>
        <AccordionContent>
          <blockquote className='!border-l-2 border-muted-foreground'>
            <Markdown className='prose-sm pl-4'>
              {reasoning}
            </Markdown>
          </blockquote>
        </AccordionContent>
      </AccordionItem>
    </Accordion>

  );
}


