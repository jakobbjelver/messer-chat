import React, { memo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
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
import { Newspaper, DraftingCompass, RemoveFormatting, SparkleIcon, SparklesIcon } from 'lucide-react';
import PrefetchLink from './prefetch-link';
import { cn } from '@/lib/utils';
import remarkDirective from 'remark-directive';
import { visit } from "unist-util-visit";
import { toString } from 'mdast-util-to-string';
import { toMarkdown } from 'mdast-util-to-markdown';
import { directiveToMarkdown } from 'mdast-util-directive'
import { DOT } from './message';
import { LoaderIcon } from './icons';

// Define a type for custom components
type CustomComponents = Components & {
  edited: React.FC<{ node: any, children: React.ReactNode }>;
  dot: React.FC<{ node: any }>; // WritingDot
  think: React.FC<{ node: any }>; // For reasoning models
};

// Define the props for the edited component
interface EditedProps {
  node: any; // You might want to be more specific about the 'node' type
  children: ReactNode;
  rawContent: string | undefined;
  cleanedContent: string | undefined;
  [key: string]: any; // Allow other props
}

const NonMemoizedMarkdown = ({ children }: { children: string }) => {

  const components: Partial<CustomComponents> = {
    // @ts-expect-error
    code: ({ node, inline, className, children, ...props }) => {

      const content = String(children).replace(/\n$/, '').replace(DOT, '')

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
    // @ts-ignore
    edited: ({ node, children, cleanedContent, rawContent, ...props }: EditedProps) => {

      return (
        <span className='bg-muted/50 rounded-lg pb-3 relative block' {...props}>
          <span className="flex flex-row justify-end items-center w-full bg-muted/80 py-2 px-4 rounded-t-lg gap-2">
            <CopyButton
              content={cleanedContent || ''}
              hint='Copy cleaned'
              className='z-10 text-foreground'
            >
              <RemoveFormatting />
            </CopyButton>
            <CopyButton
              content={rawContent || ''}
              hint='Copy raw'
              className='z-10 text-foreground'
            >
              <DraftingCompass />
            </CopyButton>
          </span>
          <span className="px-5 block">
            {children}
          </span>
        </span>
      );
    },
    // New component for 'wd' directive
    dot: () => {
      return (
        <span className='animate-pulse size-4 bg-foreground rounded-full inline-block align-middle ml-1 mb-0.5' />
      )
    },
    // @ts-ignore
    think: ({ children, isLoading, ...props }) => {
      return (
        <Accordion type="single" collapsible className="py-0 not-prose w-[680px]">
          <AccordionItem value="item-1">
            <AccordionTrigger className='text-sm px-3.5 bg-muted/50 rounded-md mb-4'>
              <span className='relative w-5'>
                {isLoading ?
                  <span className="absolute flex top-1/2 -translate-y-1/2">
                    <span className="animate-spin">
                      <LoaderIcon size={14} />
                    </span>
                  </span>
                  : <SparklesIcon size={14} />}
              </span>
              Reasoning
              <span className='flex flex-grow' />
            </AccordionTrigger>
            <AccordionContent>
              <section {...props} className='bg-muted/20 p-5 rounded-md prose prose-default text-foreground/90'>
                {children}
              </section>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      );
    },
  };

  const remarkDirectiveComponent = () => {
    // Find the preceding text node
    return (tree: any) => {
      visit(tree, (node: any, index: number | undefined, parent: any | undefined) => {
        try {
          if (node.name === 'dot' && parent && index !== undefined) {
            // Create a new node for the dot component
            const dotNode = {
              value: '',
              data: {
                hName: 'dot'
              }
            };

            if (!parent.children || !parent.children.length) return

            // Find the penultimate (last but one child, to exclude the dot since it is last) of the parent
            const lastChildIndex = parent.children.length - 2; // index minus one
            const lastChild = parent.children[lastChildIndex];

            // If a last text child is found, inject the dot into its hChildren
            if (lastChild && lastChild.name !== 'dot') { // Cannot be dot, will infinite loop
              lastChild.children = [
                ...(lastChild.children || []),
                dotNode,
              ];
            }

            parent.children.splice(index, 1);
          }

          if (
            node.type === 'containerDirective' && node.name === 'edited'
          ) {
            const rawContent = toMarkdown(node, { extensions: [directiveToMarkdown()] })
            const processedRawContent = rawContent.replace(":::edited\n", "").replace("\n:::", "");
            const cleanedContent = toString(node)

            // Directly set the hProps for the component, avoiding node.data
            node.data = {
              hName: 'edited',
              hProperties: {
                rawContent: processedRawContent,
                cleanedContent: cleanedContent,
              },
            };
          }

          if (
            node.type === 'containerDirective' && node.name === 'think'
          ) {

            node.data = {
              hName: 'think',
              hProperties: {
                isLoading: parent.children.length <= 1
              },
            };
          }
        } catch (error) {
          console.error("Error parsing directives")
        }

      });
    };
  };

  return (
    <div className={cn(
      "relative prose flex flex-col prose-default group-data-[role=user]/message:text-primary-foreground prose-pre:p-0 prose-pre:bg-transparent",
    )}>
      { /* @ts-ignore */}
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