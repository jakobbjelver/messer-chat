import { useEffect, useRef, type RefObject, useState } from 'react';

export function useScrollToBottom<T extends HTMLElement>(
  isLoading: boolean
): [RefObject<T | null>, RefObject<T | null>, boolean] {
  const containerRef = useRef<T>(null);
  const endRef = useRef<T>(null);
  const [isScrolledUp, setIsScrolledUp] = useState(false);
  const [hasRendered, setHasRendered] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const end = endRef.current;

    if (container && end) {
      const scrollToBottom = () => {
        end.scrollIntoView({ behavior: 'instant', block: 'end' });
      };

      if (!hasRendered) {
        scrollToBottom();
        setHasRendered(true);
      }

      if (isLoading && !isScrolledUp) {
        const observer = new MutationObserver(scrollToBottom);

        observer.observe(container, {
          childList: true,
          subtree: true,
          attributes: true,
          characterData: true,
        });

        scrollToBottom(); // Initial scroll to bottom when loading starts

        const handleScroll = () => {
          if (container.scrollHeight - container.scrollTop !== container.clientHeight) {
            setIsScrolledUp(true);
          }
        };

        container.addEventListener('scroll', handleScroll);

        return () => {
          observer.disconnect();
          container.removeEventListener('scroll', handleScroll);
        };
      } else {
        const handleScroll = () => {
          if (container.scrollHeight - container.scrollTop === container.clientHeight) {
            setIsScrolledUp(false);
          } else {
            setIsScrolledUp(true);
          }
        };

        container.addEventListener('scroll', handleScroll);
        return () => {
          container.removeEventListener('scroll', handleScroll);
        };
      }
    }
  }, [isLoading, isScrolledUp, hasRendered]);

  return [containerRef, endRef, isScrolledUp]; // Expose isScrolledUp
}