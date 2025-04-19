'use client';

import type {
    ChatRequestOptions,
    CreateMessage,
    Message,
} from 'ai';
import { motion } from 'framer-motion';
import type React from 'react';
import { Button } from './ui/button';
import useSWRImmutable from 'swr/immutable'
import { generateSuggestedActions, SuggestedAction } from '@/app/(chat)/actions';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';



export function SuggestedActions({
    chatId,
    append,
}: {
    chatId: string;
    append: (
        message: Message | CreateMessage,
        chatRequestOptions?: ChatRequestOptions,
    ) => Promise<string | null | undefined>;
}) {

    const { data, isLoading } = useSWRImmutable<SuggestedAction[]>(
        '/api/suggested-actions',
        generateSuggestedActions,
    );
    
    const suggestedActions: SuggestedAction[] = data || [null, null]
    
    return (
        <div className="grid sm:grid-cols-2 gap-2 mb-4">
            {suggestedActions.map((suggestedAction, index) => (
                (suggestedAction || isLoading) && <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ delay: 0.05 * index }}
                    key={`suggested-action-${index}`}
                    className={cn(isLoading && 'skeleton')}
                >
                    <Button
                        variant="ghost"
                        disabled={isLoading || !suggestedAction}
                        onClick={async () => {
                            window.history.replaceState({}, '', `/chat/${chatId}`);
                            append({
                                role: 'user',
                                content: suggestedAction?.prompt || '',
                            });
                        }}
                        className="grid grid-flow-col md:grid-flow-row w-full justify-start md:min-h-14 min-h-12 h-fit text-left border rounded-xl md:p-4 text-sm gap-1"
                    >
                        <span className={cn('text-foreground truncate', !isLoading ? 'font-medium' : (index < 1 ? 'md:w-40 w-24' : 'md:w-48 w-32'))}>
                            {suggestedAction?.displayTitle || 'x'}
                        </span>
                        <span className={cn("text-muted-foreground truncate", isLoading && (index < 1 ? 'md:w-72 w-44' : 'md:w-64 w-36'))}>
                            {suggestedAction?.displayText || 'x'}
                        </span>
                    </Button>
                </motion.div>
            ))}
        </div>

    );
}