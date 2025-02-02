'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useIsClient } from 'usehooks-ts';

export function useDialog(dialogName: string) {
    const router = useRouter();
    const isClient = useIsClient();
    const isInitialRender = useRef(true);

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
          const shouldBeOpen = getHashSegments().includes(dialogName);
          setOpen(shouldBeOpen);
      };

        if(isInitialRender.current) {
            handleHashChange();
            isInitialRender.current = false;
        }
        
        window.addEventListener('hashchange', handleHashChange);

        return () => {
            window.removeEventListener('hashchange', handleHashChange);
        };
    }, [dialogName, isClient]);

    const toggleDialog = useCallback(() => {
        setOpen((prevOpen) => {
            const newOpen = !prevOpen;
            // Perform hash manipulation outside of the state update
             updateHash(newOpen);
            return newOpen;
        });
    }, [dialogName, router, isClient]);
    
     const updateHash = (newOpen: boolean) => {
       if(!isClient) return;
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

        if (newHash) {
             window.location.hash = newHash;
        } else {
            router.replace(window.location.pathname);
        }
    }

    return { open, toggleDialog };
}