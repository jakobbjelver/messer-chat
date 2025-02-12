import React, { memo, useCallback, useMemo } from 'react';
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
import { DOT } from './message';
import { LoaderIcon } from './icons';
import remarkDirective from 'remark-directive';
import { visit } from "unist-util-visit";
import { toString } from 'mdast-util-to-string';
import { toMarkdown } from 'mdast-util-to-markdown';
import { directiveToMarkdown } from 'mdast-util-directive';


// Memoize the components object
const components: Partial<Components & {
  think: React.ComponentPropsWithoutRef<any>
  edited: React.ComponentPropsWithoutRef<any>
  dot: React.ComponentPropsWithoutRef<any>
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
        {children}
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

components.p = memo(({ children, ...props }) => (
  <div className="mb-1.5" {...props}>
    {children}
  </div>
));
components.p.displayName = "Paragraph";

components.a = memo(({ node, children, ...props }) => {
  if ('data-footnote-ref' in props) {
    return (
      <span className='size-5 inline-grid items-center justify-center rounded-full bg-muted mx-0.5'>
        <a {...props} className='text-sm no-underline'>{children}</a>
      </span>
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
          <AccordionTrigger className='text-sm px-3 bg-muted/50 rounded-md'>
            <Newspaper size={12} className='mr-3' />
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

components.think = memo(({ loading, children }: { loading: boolean, children: React.ReactNode }) => (
  <Accordion type="single" collapsible className="pt-0 pb-4 not-prose md:w-[680px] w-full">
    <AccordionItem value="item-1">
      <AccordionTrigger className="text-sm px-5 bg-muted/50 rounded-md mb-4 underline-offset-2">
        <span className="relative w-6">
          {loading ? (
            <span className="absolute flex top-1/2 -translate-y-1/2">
              <span className="animate-spin">
                <LoaderIcon size={14} />
              </span>
            </span>
          ) : (
            <SparklesIcon size={14} />
          )}
        </span>
        Reasoning
        <span className='grow' />
      </AccordionTrigger>
      <AccordionContent>
        <section className="bg-muted/20 p-5 rounded-md text-foreground/90">
          <span className="prose prose-default prose-sm">
            {children}
          </span>
        </section>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
));
components.think.displayName = "ThinkComponent";

components.dot = memo(() => (
  <span className="animate-pulse size-4 bg-foreground rounded-full inline-block align-middle ml-1 mb-0.5" />
));
components.dot.displayName = "DotComponent";

components.edited = memo(({ rawcontent, cleanedcontent, children }: { rawcontent: string, cleanedcontent: string, children: React.ReactNode }) => (
  <span className="bg-muted/50 rounded-lg pb-3 relative block my-3">
    <span className="flex flex-row justify-end items-center w-full bg-muted/80 py-2 px-4 rounded-t-lg gap-2">
      <CopyButton content={cleanedcontent} hint="Copy cleaned" className="z-10 text-foreground">
        <RemoveFormatting />
      </CopyButton>
      <CopyButton content={rawcontent} hint="Copy raw" className="z-10 text-foreground">
        <DraftingCompass />
      </CopyButton>
    </span>
    <span className="p-5 block">{children}</span>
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

const FOOTNOTE_REGEX = /\[\^\d+\]/g;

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
              const footnoteId = footnoteReference.slice(2, -1); // Extract the number, e.g., "1"
        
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

        if (
          node.type === 'containerDirective' && node.name === 'think'
        ) {

          node.tagName = "think"
          node.data = {
            hName: 'think',
            hProperties: {
              loading: parent.children.length <= 1 ? true.toString() : undefined, // Reasoning is always at top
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

const NonMemoizedMarkdown = ({ children }: { children: string }) => {

  const memoizedPlugins = useMemo(() => [remarkDirective, remarkDirectiveComponent, remarkGfm, patchPlugin], []);

  return (
    <div className="relative prose prose-default group-data-[role=user]/message:text-primary-foreground prose-pre:p-0 prose-pre:bg-transparent">
      <ReactMarkdown
        remarkPlugins={memoizedPlugins}
        components={components}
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