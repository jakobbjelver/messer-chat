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

    const suggestedActions: SuggestedAction[] = data || [{ displayText: '', displayTitle: '', prompt: '' }, { displayText: '', displayTitle: '', prompt: '' }]
    
    return (
        <div className="grid sm:grid-cols-2 gap-2 w-full mb-4">
            {suggestedActions.map((suggestedAction, index) => (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ delay: 0.05 * index }}
                    key={`suggested-action-${index}`}
                    className={cn(isLoading && 'skeleton', index > 1 ? 'hidden sm:block' : 'block')}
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
                        className="md:min-h-14 min-h-12 h-fit text-left border rounded-xl md:p-4 text-sm flex-1 gap-1 sm:flex-col w-full justify-start items-center md:items-start"
                    >
                        <span className={cn('text-foreground', !isLoading ? 'font-medium' : 'w-1/3')}>
                            {suggestedAction?.displayTitle || 'x'}
                        </span>
                        <span className={cn("text-muted-foreground", isLoading && 'w-2/3')}>
                            {suggestedAction?.displayText || 'x'}
                        </span>
                    </Button>
                </motion.div>
            ))}
        </div>

    );
}