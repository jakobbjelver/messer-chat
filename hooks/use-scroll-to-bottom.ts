import { useEffect, useRef, type RefObject, useState } from 'react';

export function useScrollToBottom<T extends HTMLElement>(
  isLoading: boolean
): [RefObject<T | null>, RefObject<T | null>, boolean] {
  const containerRef = useRef<T>(null);
  const endRef = useRef<T>(null);
  // Renamed to better reflect its purpose for the button visibility
  const [showScrollToBottomButton, setShowScrollToBottomButton] = useState(false);
  const [hasRendered, setHasRendered] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const end = endRef.current;

    if (!container || !end) {
      return; // Ensure refs are available
    }

    // Helper to check if currently at the bottom, with a small tolerance
    const isAtBottom = () => {
      const tolerance = 3; // Allow a few pixels from the absolute bottom to be considered "at bottom"
      return container.scrollHeight - container.scrollTop - container.clientHeight <= tolerance;
    };

    // Helper to scroll to the end
    const scrollToBottom = (behavior: ScrollBehavior = 'instant') => {
      end.scrollIntoView({ behavior, block: 'end' });
    };

    // Initial scroll to bottom on mount, only once
    if (!hasRendered) {
      scrollToBottom();
      setHasRendered(true);
    }

    // --- Scroll Event Listener ---
    // This function determines if the scroll-down button should be visible
    const handleScroll = () => {
      // Button should be visible if NOT at bottom AND there's actual scrollable content
      // (i.e., scrollHeight is greater than clientHeight)
      const shouldShow = !isAtBottom() && container.scrollHeight > container.clientHeight;
      setShowScrollToBottomButton(shouldShow);
    };

    container.addEventListener('scroll', handleScroll);
    // Call handleScroll immediately to set the initial state based on current scroll position.
    // This is important if content is initially large enough to be scrollable.
    handleScroll();

    // --- Mutation Observer for loading content ---
    let observer: MutationObserver | null = null;
    if (isLoading) {
      // If loading, observe changes to children to detect new messages.
      // If the user is currently at the bottom, keep scrolling to bottom as new content arrives.
      // This ensures the user stays at the bottom during streaming.
      observer = new MutationObserver(() => {
        if (isAtBottom()) { // Only auto-scroll if user is currently at the bottom
          scrollToBottom('instant');
        }
      });
      observer.observe(container, { childList: true, subtree: true });
    }

    // Cleanup function: remove event listener and disconnect observer
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (observer) {
        observer.disconnect();
      }
    };
  }, [isLoading, hasRendered]); // Dependencies: isLoading (for observer setup), hasRendered (for initial scroll)
  // showScrollToBottomButton is intentionally not a dependency as it's the state being managed by this effect.

  return [containerRef, endRef, showScrollToBottomButton]; // Expose the state for button visibility
}
