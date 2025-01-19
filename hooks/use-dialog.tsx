'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useIsClient } from 'usehooks-ts';

export function useDialog(dialogName: string) {
  const router = useRouter();
  const isClient = useIsClient();

  // Function to get the hash segments
  const getHashSegments = () => (isClient && window) ? window.location.hash.substring(1).split(',') : [];

  // Initialize state using a function and getHashSegments
  const [open, setOpen] = useState(() => {
    if (!isClient) return false;
    return getHashSegments().includes(dialogName);
  });

  useEffect(() => {
    if (!isClient) return;
    const handleHashChange = () => {
      setOpen(getHashSegments().includes(dialogName));
    };

    handleHashChange(); // Initial check
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [dialogName, isClient]);

  const toggleDialog = useCallback(() => {
    setOpen((prevOpen) => {
      const newOpen = !prevOpen;
      let hashSegments = getHashSegments();

      if (newOpen) {
        if (!hashSegments.includes(dialogName)) {
          hashSegments.push(dialogName);
        }
      } else {
        hashSegments = hashSegments.filter((segment) => segment !== dialogName);
      }

      let newHash = hashSegments.length > 0 ? hashSegments.join(',') : '';
      // Remove leading comma if present
      if (newHash.startsWith(',')) {
        newHash = newHash.substring(1);
      }

      if (isClient) {
        if (newHash) {
          window.location.hash = newHash;
        } else {
          router.replace(window.location.pathname);
        }
      }
      return newOpen;
    });
  }, [dialogName, router, isClient]);

  return { open, toggleDialog };
}