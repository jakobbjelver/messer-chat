import Link from 'next/link';
import React, { memo, ReactNode } from 'react';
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
import { Newspaper, Clipboard } from 'lucide-react';
import PrefetchLink from './prefetch-link';
import { cn } from '@/lib/utils';
import remarkDirective from 'remark-directive';
import { visit } from "unist-util-visit";
import removeMd from 'remove-markdown';

// Define a type for custom components
type CustomComponents = Components & {
  edited: React.FC<{ node: any, children: React.ReactNode }>;
  wd: React.FC<{ node: any }>; // WritingDot
};

// Define the props for the edited component
interface EditedProps {
  node: any; // You might want to be more specific about the 'node' type
  children: ReactNode;
  [key: string]: any; // Allow other props
}

const NonMemoizedMarkdown = ({ children }: { children: string }) => {

  const components: Partial<CustomComponents> = {
    // @ts-expect-error
    code: ({ node, inline, className, children, ...props }) => {

      const content = String(children).replace(/\n$/, '')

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
    },
    // New component for 'edited' directive
    edited: ({ node, children, ...props }: EditedProps) => {
      // Function to extract text content from children
      const extractText = (children: ReactNode): string => {
        if (typeof children === 'string') {
          return children;
        }
        if (Array.isArray(children)) {
          return children.map(child => extractText(child)).join('');
        }
        if (children && typeof children === 'object' && 'props' in children && children.props && 'children' in children.props) {
          return extractText(children.props.children);
        }
        return '';
      };

      // Extract text content from the children
      const textContent = extractText(children);

      return (
        <div className='bg-muted/50 rounded-lg px-5 pb-3 pt-10' {...props}>
          <CopyButton
            content={removeMd(textContent.replace(/\n$/, '') || '')}
            className='top-3 right-16 absolute z-10 text-foreground'
          />
          <CopyButton
            content={textContent.replace(/\n$/, '') || ''}
            hint='Copy raw'
            className='top-3 right-3 absolute z-10 text-foreground'
          >
            <Clipboard />
          </CopyButton>
          {children}
        </div>
      );
    },
    // New component for 'writingDot' directive
    wd: ({ node, ...props }) => {
      return (
        <span className='animate-pulse size-4 bg-foreground rounded-full absolute' {...props} />
      )
    }
  };

  const remarkDirectiveComponent = () => {
    return (tree: any) => {
      visit(tree, (node: any) => {

        if (
          node.name === 'edited'
        ) {
          const data = node.data || (node.data = {});
          data.hName = 'edited';
        }

        if (
          node.name === 'wd'
        ) {
          const data = node.data || (node.data = {});
          data.hName = 'wd';
        }

      });
    };
  };

  return (
    <div className={cn(
      "relative prose prose-default group-data-[role=user]/message:text-primary-foreground prose-pre:p-0 prose-pre:bg-transparent",
    )}>
      <ReactMarkdown remarkPlugins={[remarkDirective, remarkDirectiveComponent, remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
};

export const Markdown = memo(
  NonMemoizedMarkdown,
  (prevProps, nextProps) => prevProps.children === nextProps.children,
);