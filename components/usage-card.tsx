'use client';

import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Hand } from 'lucide-react';
import { LanguageModelUsage } from 'ai';
import { models } from '@/lib/ai/models';
import { Progress } from './ui/progress';

export function UsageCard(
    {
        selectedModelId,
        usage
    }:
        {
            selectedModelId: string,
            usage: LanguageModelUsage | null
        }) {

    const selectedModel = models.find((model) => model.id === selectedModelId)

    return (
        <Popover>
            <PopoverTrigger>
                <Button
                    variant="outline"
                    size={'icon'}
                    className="md:size-8 size-10"
                >
                    <Hand />
                </Button>
            </PopoverTrigger>
            <PopoverContent className='space-y-2 pb-5 pt-4 max-w-fit'>
                    <p className='font-bold'>Token usage</p>
                    <div className='grid grid-cols-2'>
                        <p>Completion</p>
                        <p className='text-right'>{usage?.completionTokens || 0}</p>
                        <p>Prompt</p>
                        <p className='text-right'>{usage?.promptTokens || 0}</p>
                        <p>Total</p>
                        <p className='text-right'>{usage?.totalTokens || 0}</p>
                        <p>Available</p>
                        <p className='text-right'>{selectedModel?.context_window_tokens || 0}</p>
                    </div>
                    <Progress className='h-1 w-full' value={(usage?.totalTokens || 0) / (selectedModel?.context_window_tokens || 0) * 100} />
            </PopoverContent>
        </Popover>
    );
}
