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
import { LanguageModelUsage } from 'ai';
import { UsageCard } from './usage-card';
import { Settings } from './settings';
import { Share } from './share';
import { ShareDialog } from './share/dialog';

export function ChatHeader(
  {
    chatId,
    selectedModelId,
    selectedKnowledgeBaseIds,
    usage,
  }: {
    chatId?: string | undefined,
    selectedModelId: string,
    selectedKnowledgeBaseIds: string[] | [],
    usage: LanguageModelUsage | null
  }) {
  const router = useRouter();
  const { open } = useSidebar();

  const { width: windowWidth } = useWindowSize();

  return (
    <header className="flex sticky top-0 bg-background py-2 items-center px-2 gap-1 md:gap-2">
      <SidebarToggle />
      {(!open || windowWidth < 768) ? (
        <>
          <BetterTooltip content="New chat">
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
          <div className='order-2'>
            <ShareDialog chatId={chatId}/>
          </div>
          <div className='order-2'>
            <Settings />
          </div>
        </>
      ) :
        (
          <>
            <div className='order-2 ml-auto'>
              <ShareDialog chatId={chatId}/>
            </div>
            <div className='order-2'>
              <Settings />
            </div>
          </>
        )}
      <KnowledgeBase selectedKnowledgeBaseIds={selectedKnowledgeBaseIds} />
      <UsageCard
        selectedModelId={selectedModelId}
        usage={usage}
      />
      <ModelSelector
        selectedModelId={selectedModelId}
        className="order-1"
      />
    </header>
  );
}
