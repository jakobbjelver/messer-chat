import { useEffect, useRef, type RefObject, useState } from 'react';

export function useScrollToBottom<T extends HTMLElement>(
  isLoading: boolean
): [RefObject<T>, RefObject<T>] {
  const containerRef = useRef<T>(null);
  const endRef = useRef<T>(null);
  const [isUserScrolledUp, setIsUserScrolledUp] = useState(false);


  useEffect(() => {
    const container = containerRef.current;
    const end = endRef.current;


    if (container && end && isLoading && !isUserScrolledUp) {
      const scrollToBottom = () => {
        end.scrollIntoView({ behavior: 'instant', block: 'end' });
      };

      const observer = new MutationObserver(scrollToBottom);

      observer.observe(container, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });

      scrollToBottom() // Initial scroll to bottom when loading starts

      const handleScroll = () => {
        if (container.scrollHeight - container.scrollTop !== container.clientHeight) {
          setIsUserScrolledUp(true);
        }
      };

      container.addEventListener('scroll', handleScroll);


      return () => {
        observer.disconnect();
        container.removeEventListener('scroll', handleScroll);
      };
    }
    else if (container) {
      const handleScroll = () => {
        if (container.scrollHeight - container.scrollTop === container.clientHeight) {
          setIsUserScrolledUp(false);
        }
      };

      container.addEventListener('scroll', handleScroll);
      return () => {
        container.removeEventListener('scroll', handleScroll);
      };
    }
  }, [isLoading, isUserScrolledUp]);

  return [containerRef, endRef];
}
