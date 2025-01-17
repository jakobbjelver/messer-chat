// hooks/use-server-action.ts
import { useState, useCallback, useTransition } from "react";
import { toast } from "sonner";

type Action<T extends (...args: any[]) => Promise<any>> = T;

type UseServerActionReturn<T extends (...args: any[]) => Promise<any>> = {
    execute: (...args: Parameters<T>) => Promise<ReturnType<T> | undefined>;
    pending: boolean;
    error: Error | null;
    resetError: () => void;
};

export function useServerAction<T extends (...args: any[]) => Promise<any>>(
    action: Action<T>
): UseServerActionReturn<T> {
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState<Error | null>(null);

    const resetError = useCallback(() => {
        setError(null);
    }, []);

    const execute = useCallback(
        async (...args: Parameters<T>): Promise<ReturnType<T> | undefined> => {
            setError(null);
            let result;
            try {
                startTransition(async () => {
                    result = await action(...args);
                });

                return result
            } catch (err: any) {
                setError(err);
                toast.error(err.message || "An error occurred.");
                return undefined;
            }
        },
        [action, startTransition, toast]
    );

    return { execute, pending, error, resetError };
}