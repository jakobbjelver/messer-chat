import React, { memo, useCallback, useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyButton } from './copy-button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Newspaper, RemoveFormattingIcon, DraftingCompassIcon } from 'lucide-react';
import PrefetchLink from './prefetch-link';
import { DOT } from './message';
import remarkDirective from 'remark-directive';
import { visit } from "unist-util-visit";
import { toString } from 'mdast-util-to-string';
import { toMarkdown } from 'mdast-util-to-markdown';
import { directiveToMarkdown } from 'mdast-util-directive';
import { cn } from '@/lib/utils';


// Memoize the components object
const components: Partial<Components & {
  edited: React.ComponentPropsWithoutRef<any>
  dot: React.ComponentPropsWithoutRef<any>
  math: React.ComponentPropsWithoutRef<any>
}> = {
  // @ts-expect-error
  code: ({ node, inline, className, children, ...props }) => {
    const content = String(children).replace(/\n$/, '').replace(DOT, '');
    const match = /language-(\w+)/.exec(className || '');

    return !inline && match ? (
      // @ts-expect-error
      <pre
        {...props}
        className={`${className} relative overflow-clip rounded-md bg-clip-content text-sm`}
      >
        <CopyButton content={content} hint='Copy' className='top-3 right-3 absolute z-10 text-foreground' />
        <SyntaxHighlighter
          // @ts-expect-error
          style={materialDark}
          showLineNumbers
          language={match[1]}
          PreTag="div"
          {...props}
        >
          {content}
        </SyntaxHighlighter>
      </pre>
    ) : (
      <code className={`${className} text-sm bg-muted text-foreground py-0.5 px-1 rounded-md`} {...props}>
        {content}
      </code>
    );
  },
};
// @ts-expect-error
components.code.displayName = "CodeBlock";

components.sup = memo(({ children, ...props }) => (
  <sup {...props} className="text-sm">{children}</sup>
));
components.sup.displayName = "Superscript";


components.span = memo(({ className, children, ...props }) => {

  if(className !== 'katex') return (
    <span className={className} {...props}>{children}</span>
  )

  return (
    <span className={cn(`bg-muted text-foreground p-2 rounded-md relative inline-flex`, className)} {...props}>
      {children}
    </span>
  )
});

components.span.displayName = "Span";

components.p = memo(({ children, ...props }) => (
  <div className="mb-1.5" {...props}>
    {children}
  </div>
));
components.p.displayName = "Paragraph";

components.a = memo(({ node, children, ...props }) => {
  if ('data-footnote-ref' in props) {
    return (
      <a {...props} className='size-5 no-underline inline-grid items-center justify-center rounded-full bg-muted hover:opacity-70 mx-0.5'>
        <span className='text-sm'>{children}</span>
      </a>
    );
  }
  if ('data-footnote-backref' in props) {
    return <a {...props} className='text-sm underline-offset-2 mx-1'>{children}</a>;
  }
  return <PrefetchLink href={props.href || ''} target='_blank' {...props} className='underline-offset-2'>{children}</PrefetchLink>;
});
components.a.displayName = "Anchor";

components.section = memo(({ node, children, ...props }) => {
  if ('data-footnotes' in props) {
    return (
      <Accordion type="single" collapsible className="w-full mb-4">
        <AccordionItem value="item-1">
          <AccordionTrigger className='text-sm px-3 bg-muted/50 hover:bg-muted/30 rounded-md hover:no-underline'>
            <span>
              <Newspaper size={12} className='mr-3' />
            </span>
            Sources
            <span className='grow' />
          </AccordionTrigger>
          <AccordionContent>
            <section {...props} className='bg-muted/20 footnotes py-1 px-3 rounded-md text-sm/7'>
              {children}
            </section>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  }
  return <section {...props}>{children}</section>;
});
components.section.displayName = "Section";

components.table = memo(({ node, children, ...props }) => (
  <div className='overflow-x-auto'>
    <table className='table-auto' {...props}>{children}</table>
  </div>
));
components.table.displayName = "Table";


components.dot = memo(() => (
  <span className="animate-pulse size-4 bg-foreground rounded-full inline-block align-middle ml-1 mb-0.5" />
));
components.dot.displayName = "DotComponent";

components.edited = memo(({ rawcontent, cleanedcontent, children }: { rawcontent: string, cleanedcontent: string, children: React.ReactNode }) => (
  <span className="bg-muted/50 rounded-lg pb-3 relative block my-3">
    <span className="flex flex-row justify-end items-center w-full bg-muted/80 py-2 px-4 rounded-t-lg gap-2">
      <CopyButton content={cleanedcontent} hint="Copy cleaned" className="z-10 text-foreground">
        <RemoveFormattingIcon />
      </CopyButton>
      <CopyButton content={rawcontent} hint="Copy raw" className="z-10 text-foreground">
        <DraftingCompassIcon />
      </CopyButton>
    </span>
    <span className="p-5 block break-words">{children}</span>
  </span>
));
components.edited.displayName = "EditedComponent";

function findPenultimateNode(node: any) {
  let lastTextNodeParent: any | null = null;

  function traverse(currentNode: any) {
    if (!currentNode.children || currentNode.children.length === 0) {
      return;
    }

    for (let i = 0; i < currentNode.children.length; i++) {
      const child = currentNode.children[i];

      if (child.type === 'text' && child.value.trim() !== '') {
        lastTextNodeParent = currentNode; // Capture the container (not just the text node)
      } else if (child.type !== 'text' && child.name !== 'dot') {
        traverse(child);
      }
    }
  }

  traverse(node);
  return lastTextNodeParent;
}

const FOOTNOTE_REGEX = /\[\^?\d+\]/g;

// Memoize the remarkDirectiveComponent plugin
const remarkDirectiveComponent = () => {
  return (tree: any) => {
    visit(tree, (node: any, index: number | undefined, parent: any | undefined) => {
      try {

        /**
         This code removes any in-text footnotes that miss a reference definition
        */
        if (node.type === 'text' && node.value) {
          const footnoteMatches = node.value.matchAll(FOOTNOTE_REGEX); // Use matchAll to get all matches

          if (footnoteMatches) {
            for (const match of footnoteMatches) {  // Iterate through all matches
              const footnoteReference = match[0]; // e.g., "[^1]"
              let footnoteId;

              if (footnoteReference.includes('^')) {
                footnoteId = footnoteReference.slice(2, -1);
              } else {
                footnoteId = footnoteReference.slice(1, -1);
              }
              // Check if a corresponding footnote definition exists
              const footnoteDefinitionExists = tree.children.some((child: any) => {
                return (
                  child.type === 'footnoteDefinition' && child.identifier === footnoteId
                );
              });

              if (!footnoteDefinitionExists) {

                // Remove the reference (remove only the current one!)
                node.value = node.value.replace(footnoteReference, "");
              }
            }
          }
        }

        // Targets the dot directive (:::dot :::) and replaces it with a Dot component (loading/streaming dot)
        if (node.name === 'dot' && parent && index !== undefined) {
          // Create a new node for the dot component
          const dotNode = {
            value: '',
            tagName: 'dot',
            data: {
              hName: 'dot'
            }
          };

          if (!parent.children || parent.children.length === 0) return;

          // Find the absolute penultimate child
          const targetNode = findPenultimateNode(parent);
          if (targetNode) {
            targetNode.children = [...(targetNode.children || []), dotNode];
          }

          // Remove the empty dot directive from the parent
          parent.children.splice(index, 1);
        }

        if (
          node.type === 'containerDirective' && node.name === 'edited'
        ) {
          const rawContent = toMarkdown(node, { extensions: [directiveToMarkdown()] })
          const processedRawContent = rawContent.replace(":::edited\n", "").replace("\n:::", "");
          const cleanedContent = toString(node)

          node.tagName = "edited"
          node.data = {
            hName: 'edited',
            hProperties: {
              rawcontent: processedRawContent, // For copy raw MD
              cleanedcontent: cleanedContent, // For copy clean text
            },
          };
        }

      } catch (error) {
        console.error("Error parsing directives: ", error)
      }
    });
  };
};

// This fixes a bug that is caused by mdast-util-to-hast when parsing a looseListItem
const patchPlugin = () => (tree: any) => {
  visit(tree, (node) => {
    if (node.children === undefined) {
      node.children = [];
    }
  });
};

const NonMemoizedMarkdown = ({ children, className }: { children: string, className?: string }) => {

  const memoizedPlugins = useMemo(() => [
    remarkGfm,             // First ensure standard Markdown is parsed
    remarkMath,
    remarkDirective,       // Custom directives next
    remarkDirectiveComponent,
    patchPlugin
  ], []);

  const memoizedRehypePlugins = useMemo(() => [() => rehypeKatex({ output: 'mathml' })], []);

  return (
    <div className={cn(
      "relative overflow-clip text-pretty prose prose-default group-data-[role=user]/message:text-primary-foreground prose-pre:p-0 prose-pre:bg-transparent",
      className
    )}>
      <ReactMarkdown
        remarkPlugins={memoizedPlugins}
        components={components}
        rehypePlugins={memoizedRehypePlugins}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
};

export const Markdown = memo(
  NonMemoizedMarkdown,
  (prevProps, nextProps) => prevProps.children === nextProps.children,
);