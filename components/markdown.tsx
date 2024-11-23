import Link from 'next/link';
import React, { memo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyButton } from './copy-button';
import { Circle } from 'lucide-react';

const NonMemoizedMarkdown = ({ children}: { children: string }) => {

  const DotIcon = () => (
    <span className='text-xs animate-pulse w-5 h-4 bg-foreground text-foreground rounded-full'>---</span> // Customize the icon as needed
  );

  const components: Partial<Components> = {
    p: ({ children }) => {
      const text = String(children);
      // Replace the special character with the DotIcon component
      return text.includes('@@DOT@@') ? (
        <span>
          {text.split('@@DOT@@').map((part, index) => (
            <React.Fragment key={index}>
              {part}
              {index < text.split('@@DOT@@').length - 1 && <DotIcon />}
            </React.Fragment>
          ))}
        </span>
      ) : (
        <span>
          {children}
        </span>

      );
    },

    // @ts-expect-error
    code: ({ node, inline, className, children, ...props }) => {

      const match = /language-(\w+)/.exec(className || '');
      return !inline && match ? (
        // @ts-expect-error
        <div
          {...props}
          className={`${className} relative overflow-clip rounded-md bg-clip-content`}
        >
          <CopyButton content={String(children).replace(/\n$/, '')} className='top-3 right-3 absolute z-10 text-foreground' />
          <SyntaxHighlighter
            // @ts-ignore
            style={materialDark}
            language={match[1]}
            PreTag="div"
            {...props}
          >
            {String(children).replace(/\n$/, '')}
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
