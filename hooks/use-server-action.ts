import { useState, useCallback } from "react";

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
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const resetError = useCallback(() => {
        setError(null);
    }, []);

    const execute = async (...args: Parameters<T>): Promise<ReturnType<T> | undefined> => {
        setPending(true);
        setError(null);
        let result: ReturnType<T> | undefined;

        try {
            result = await action(...args);
        } catch (err: any) {
            setError(err);
            throw err
        } finally {
            setPending(false);
        }

        return result;
    }

    return { execute, pending, error, resetError };
}