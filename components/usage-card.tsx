'use client';

import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Gauge, Hand } from 'lucide-react';
import { LanguageModelUsage } from 'ai';
import { models } from '@/lib/ai/models';
import { Progress } from './ui/progress';
import { BetterTooltip } from './ui/tooltip';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import useHotkeys from '@/hooks/use-hotkeys';
import { useState } from 'react';

export function UsageCard({
    selectedModelId,
    usage
}: {
    selectedModelId: string | undefined,
    usage: LanguageModelUsage | null
}) {

    const [open, setOpen] = useState(false)

    const hotkeys = {
        [Hotkeys.TOGGLE_USAGE]: () => setOpen(prev => !prev),
    };

    useHotkeys(hotkeys);

    const selectedModel = models.find((model) => model.id === selectedModelId)

    const formatter = new Intl.NumberFormat('fr-FR'); // 'fr-FR' uses space as a thousands separator

    return (
        <Popover open={open} onOpenChange={() => setOpen(prev => !prev)}>
            <BetterTooltip content="Usage">
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        size={'icon'}
                        className="md:size-8 size-10"
                    >
                        <Gauge />
                    </Button>
                </PopoverTrigger>
            </BetterTooltip>
            <PopoverContent className='space-y-2 pb-5 pt-4 max-w-fit ml-3'>
                <p className='font-bold'>Token usage</p>
                <div className='grid grid-cols-2'>
                    <p>Completion</p>
                    <p className='text-right font-mono'>{formatter.format(usage?.completionTokens || 0)}</p>
                    <p>Prompt</p>
                    <p className='text-right font-mono'>{formatter.format(usage?.promptTokens || 0)}</p>
                    <p>Total</p>
                    <p className='text-right font-mono'>{formatter.format(usage?.totalTokens || 0)}</p>
                    <p>Available</p>
                    <p className='text-right font-mono'>{formatter.format(selectedModel?.stats.context_window_tokens || 0)}</p>
                </div>
                <Progress className='h-1 w-full' value={(usage?.totalTokens || 0) / (selectedModel?.stats.context_window_tokens || 0) * 100} />
            </PopoverContent>
        </Popover>
    );
}
