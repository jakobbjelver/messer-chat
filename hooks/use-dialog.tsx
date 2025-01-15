'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export function useDialog(dialogName: string) {
  const router = useRouter();

  // Function to get the hash without the '#'
  const getHash = () => window && window.location.hash.substring(1).split(',')[0];

  // Initialize state using a function and getHash
  const [open, setOpen] = useState(() => getHash().includes(dialogName));

  useEffect(() => {
    const handleHashChange = () => {
      setOpen(getHash().includes(dialogName));
    };

    handleHashChange(); // Initial check
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [dialogName]);

  const toggleDialog = useCallback(() => {
    setOpen((prevOpen) => {
      const newOpen = !prevOpen;
      let hash = getHash();
      if (newOpen) {
        hash = dialogName;
      } else {
        hash = '';
      }

      if (hash) {
        window.location.hash = hash;
      } else {
        // Use router.replace to remove the /#
        router.replace(window.location.pathname);
      }
      return newOpen;
    });
  }, [dialogName, router]);

  return { open, toggleDialog };
}