'use client';

import type { Message } from 'ai';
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

export const PreviewMessage = ({
  chatId,
  message,
  vote,
  isLoading,
}: {
  chatId: string;
  message: Message;
  vote: Vote | undefined;
  isLoading: boolean;
}) => {
  return (
    <motion.div
      className="w-full mx-auto max-w-3xl px-4 group/message"
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      data-role={message.role}
    >
      <div
        className={cx(
          'group-data-[role=user]/message:bg-primary group-data-[role=user]/message:selection:bg-primary-foreground group-data-[role=user]/message:selection:text-primary group-data-[role=user]/message:text-primary-foreground flex gap-4 group-data-[role=user]/message:px-3 w-full group-data-[role=user]/message:w-fit group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl group-data-[role=user]/message:py-2 rounded-xl',
        )}
      >
        {message.role === 'assistant' && (
          <div className="size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border -mt-1">
            <SparklesIcon size={14} />
          </div>
        )}
        <div className="flex flex-col gap-2 max-w-[80dvw] md:max-w-[700px] text-wrap overflow-hidden">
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
                      <Calculate content={result}/>
                    ) : toolName === 'bing_web_search' ? (
                      <Search content={result}/>
                    ) : 
                    toolName === 'browse' ? (
                      <Browse content={result}/>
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
                    className={cx({
                      skeleton: ['calculate'].includes(toolName),
                    })}
                  >
                    {toolName === 'calculate' ? (
                      <Calculate/>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          {message.experimental_attachments && (
            <div className="flex flex-row gap-2">
              {message.experimental_attachments.map((attachment) => (
                <PreviewAttachment
                  key={attachment.url}
                  attachment={attachment}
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
          />
        </div>
      </div>
    </motion.div>
  );
};

export const ThinkingMessage = () => {
  const role = 'assistant';

  return (
    <motion.div
      className="w-full mx-auto max-w-3xl px-4 group/message"
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1, transition: { delay: 1 } }}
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
        <div className="size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border -mt-1">
          <SparklesIcon size={14} />
        </div>

        <div className="flex flex-col gap-2 w-fit">
          <div className="flex flex-row gap-4 text-muted-foreground relative ">
            Thinking
            <div className="animate-spin absolute text-zinc-500 top-1 -right-6">
              <LoaderIcon />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
