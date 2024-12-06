'use client';

import { useRouter } from 'next/navigation';
import { useWindowSize } from 'usehooks-ts';
import { ModelSelector } from '@/components/model-selector';
import { SidebarToggle } from '@/components/sidebar-toggle';
import { Button } from '@/components/ui/button';
import { BetterTooltip } from '@/components/ui/tooltip';
import { useSidebar } from './ui/sidebar';
import { File, Hand, MessageSquarePlus, PenBox } from 'lucide-react';
import { AnimatePresence, motion } from "framer-motion";
import { useState } from 'react';
import { KnowledgeBase } from './knowledge-base';
import { DialogProvider } from '@/hooks/use-dialog';
import { LanguageModelUsage } from 'ai';
import { models } from '@/lib/ai/models';
import { Progress } from './ui/progress';
import { JSONValue } from 'postgres';

export function ChatHeader(
  { selectedModelId,
    selectedKnowledgeBaseIds,
    usage }:
    {
      selectedModelId: string,
      selectedKnowledgeBaseIds: string[] | [],
      usage: LanguageModelUsage | null
    }) {
  const router = useRouter();
  const { open } = useSidebar();

  const { width: windowWidth } = useWindowSize();

  const selectedModel = models.find((model) => model.id === selectedModelId)

  return (
    <header className="flex sticky top-0 bg-background py-2 items-center px-2 md:px-2 gap-2">
      <SidebarToggle />
      {(!open || windowWidth < 768) && (
        <BetterTooltip content="New Chat">
          <Button
            variant="outline"
            size={'icon'}
            className="order-2 ml-auto md:size-8 size-10"
            onClick={() => {
              router.push('/');
              router.refresh();
            }}
          >
            <PenBox />
          </Button>
        </BetterTooltip>
      )}
      <DialogProvider dialogName='knowledge-base'>
        <KnowledgeBase selectedKnowledgeBaseIds={selectedKnowledgeBaseIds} />
      </DialogProvider>
      <BetterTooltip content={
        <div className='space-y-2 py-3'>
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
        </div>}>
        <Button
          variant="outline"
          size={'icon'}
          className="md:size-8 size-10"
        >
          <Hand />
        </Button>
      </BetterTooltip>
      <ModelSelector
        selectedModelId={selectedModelId}
        className="order-1 md:order-2"
      />
    </header>
  );
}
