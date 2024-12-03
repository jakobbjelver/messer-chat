import Link from 'next/link';
import React, { memo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyButton } from './copy-button';
import virtualizedRenderer from 'react-syntax-highlighter-virtualized-renderer';

const NonMemoizedMarkdown = ({ children }: { children: string }) => {

  const DotIcon = () => (
    <div className='text-xs animate-pulse size-4 bg-foreground rounded-full absolute' /> // Customize the icon as needed
  );

  const dot = '@@DOT@@'

  const components: Partial<Components> = {
    strong: ({ children }) => {

      if (children?.toString().endsWith('@@DOT@@')) {
        return (
        <span className='inline-flex items-center relative h-3 w-5'>
          <DotIcon />
        </span>)
      } else {
        return (
          <span className='font-bold'>
            {children}
          </span>
        )
      }
    },

    // @ts-expect-error
    code: ({ node, inline, className, children, ...props }) => {

      const dotString = '**' + dot + '**'
      const content = String(children).replace(/\n$/, '').replace(dotString, '')

      const match = /language-(\w+)/.exec(className || '');
      return !inline && match ? (
        // @ts-expect-error
        <div
          {...props}
          className={`${className} relative overflow-clip rounded-md bg-clip-content`}
        >
          <CopyButton content={content} className='top-3 right-3 absolute z-10 text-foreground' />
          <SyntaxHighlighter
            // @ts-ignore
            style={materialDark}
            showLineNumbers
            language={match[1]}
            PreTag="div"
            {...props}
          >
            {content}
          </SyntaxHighlighter>
        </div>
      ) : (
        <code
          className={`${className} text-sm bg-zinc-100 dark:bg-zinc-800 text-foreground py-0.5 px-1 rounded-md`}
          {...props}
        >
          {children}
        </code>
      );
    },
  };

  return (
    <div className="relative prose prose-stone group-data-[role=user]/message:prose-invert group-data-[role=user]/message:text-primary-foreground group-data-[role=assistant]/message:dark:prose-invert dark:text-primary-foreground prose-pre:p-0 prose-pre:bg-transparent">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
};

export const Markdown = memo(
  NonMemoizedMarkdown,
  (prevProps, nextProps) => prevProps.children === nextProps.children,
);