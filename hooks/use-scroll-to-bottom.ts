import { useEffect, useRef, type RefObject } from 'react';

export function useScrollToBottom<T extends HTMLElement>(isLoading: boolean): [
  RefObject<T>,
  RefObject<T>,
] {
  const containerRef = useRef<T>(null);
  const endRef = useRef<T>(null);

  useEffect(() => {
    const container = containerRef.current;
    const end = endRef.current;

    if (container && end) {
      const observer = new MutationObserver(() => {
        // Check if the user is at the bottom
        const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 10;

        if (isLoading && isAtBottom) {
          // end.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }

        // Always scroll to bottom if not loading
        if (isLoading) {
         // end.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      });

      observer.observe(container, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });

      // Initial scroll to bottom
      //end.scrollIntoView({ behavior: 'smooth', block: 'end' });

      return () => observer.disconnect();
    }
  }, [isLoading]);

  return [containerRef, endRef];
}