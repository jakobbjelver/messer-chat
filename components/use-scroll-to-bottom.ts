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
        if (isLoading) {
          end.scrollIntoView({ behavior: 'instant', block: 'end' });
        }
      });

      observer.observe(container, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });

      // Scroll to bottom on component mount
      end.scrollIntoView({ behavior: 'instant', block: 'end' });

      return () => observer.disconnect();
    }
  }, [isLoading]); // Add isLoading to the dependency array

  return [containerRef, endRef];
}