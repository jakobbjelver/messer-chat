import Link from 'next/link';
import React, { memo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyButton } from './copy-button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Newspaper } from 'lucide-react';
import PrefetchLink from './prefetch-link';
import { cn } from '@/lib/utils';

const NonMemoizedMarkdown = ({ children }: { children: string }) => {

  const DotIcon = () => (
    <span className='animate-pulse size-4 bg-foreground rounded-full absolute' /> // Customize the icon as needed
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
          <CopyButton content={content} hint='Copy' className='top-3 right-3 absolute z-10 text-foreground' />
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
          className={`${className} text-sm bg-muted text-foreground py-0.5 px-1 rounded-md`}
          {...props}
        >
          {children}
        </code>
      );
    },
    sup: ({ children, ...props }) => {
      return (
        <sup {...props} className="text-sm">
          {children}
        </sup>
      );
    },
    a: ({ node, children, ...props }) => {
      if ('data-footnote-ref' in props) {
        return (
          <span className='size-5 inline-grid items-center justify-center rounded-full bg-muted'>
            <a {...props} className='text-sm no-underline'>
              {children}
            </a>
          </span>
        )
      }
      if ('data-footnote-backref' in props) {
        return (
          <a {...props} className='text-sm underline-offset-2 mx-1'>
            {children}
          </a>
        )
      }
      return (
        <PrefetchLink href={props.href || ''} {...props} className='underline-offset-2'>
          {children}
        </PrefetchLink>
      )
    },
    section: ({ node, children, ...props }) => {
      if ('data-footnotes' in props) {
        return (
          <Accordion type="single" collapsible className="w-full mb-4">
            <AccordionItem value="item-1">
              <AccordionTrigger className='text-sm px-3 bg-muted/50 rounded-md'>
                <Newspaper size={12} className='mr-3' />
                Sources
                <span className='grow' />
              </AccordionTrigger>
              <AccordionContent>
                <section {...props} className='bg-muted/20 footnotes py-1 px-3 rounded-md'>
                  {children}
                </section>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )
      }
      return <section {...props}>{children}</section>
    },
    table: ({ node, children, ...props }) => {
      return (
        <div className='overflow-x-auto'>
          <table className='table-auto' {...props}>
            {children}
          </table>
        </div>
      )
    }
  };

  return (
    <div className={cn(
      "relative prose prose-default group-data-[role=user]/message:text-primary-foreground prose-pre:p-0 prose-pre:bg-transparent",
      )}>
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