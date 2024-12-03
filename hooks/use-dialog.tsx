'use client';

import * as React from 'react';

type DialogContextType = {
    open: boolean;
    setOpen: (open: boolean) => void;
    toggleDialog: () => void;
};

const DialogContext = React.createContext<DialogContextType | null>(null);

function useDialog() {
    const context = React.useContext(DialogContext);
    if (!context) {
        throw new Error('useDialog must be used within a DialogProvider.');
    }
    return context;
}

const DialogProvider: React.FC<{ children: React.ReactNode, dialogName: string }> = ({ children, dialogName }) => {
    const [open, setOpenState] = React.useState(false);

    // Load the state from the URL hash when the component mounts
    React.useEffect(() => {
        const checkHash = () => {
            const hash = window.location.hash.substring(1); // Remove the '#' character
            setOpenState(hash === dialogName);
        };

        checkHash(); // Check the hash on mount
        window.addEventListener('hashchange', checkHash); // Listen for hash changes

        return () => {
            window.removeEventListener('hashchange', checkHash); // Clean up the event listener
        };
    }, [open, dialogName]);

    // Update the URL hash whenever the dialog state changes
    const setOpen = React.useCallback((value: boolean) => {
        setOpenState(value);
        if (value) {
            window.location.hash = dialogName;
        } else {
            window.location.hash = ''; // Clear the hash if the dialog is closed
        }
    }, [dialogName]);

    const toggleDialog = React.useCallback(() => {
        setOpenState((prevOpen) => {
            const newOpen = !prevOpen;
            if (newOpen) {
                window.location.hash = dialogName;
            } else {
                window.location.hash = ''; // Clear the hash if the dialog is closed
            }
            return newOpen;
        });
    }, [dialogName]);

    // Ensure the dialog state is synchronized with the URL hash
    React.useEffect(() => {
        const hash = window.location.hash.substring(1);
        if (hash === dialogName && !open) {
            setOpenState(true);
        } else if (hash !== dialogName && open) {
            setOpenState(false);
        }
    }, [open, dialogName]);

    const contextValue = React.useMemo(() => ({
        open,
        setOpen,
        toggleDialog,
    }), [open, setOpen, toggleDialog]);

    return (
        <DialogContext.Provider value={contextValue}>
            {children}
        </DialogContext.Provider>
    );
};

export { useDialog, DialogProvider };