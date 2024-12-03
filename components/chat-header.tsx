'use client';

import { useRouter } from 'next/navigation';
import { useWindowSize } from 'usehooks-ts';
import { ModelSelector } from '@/components/model-selector';
import { SidebarToggle } from '@/components/sidebar-toggle';
import { Button } from '@/components/ui/button';
import { BetterTooltip } from '@/components/ui/tooltip';
import { useSidebar } from './ui/sidebar';
import { File, MessageSquarePlus, PenBox } from 'lucide-react';
import { AnimatePresence, motion } from "framer-motion";
import { useState } from 'react';
import { KnowledgeBase } from './knowledge-base';
import { DialogProvider } from '@/hooks/use-dialog';

export function ChatHeader({ selectedModelId, selectedKnowledgeBaseIds }: { selectedModelId: string, selectedKnowledgeBaseIds: string[] | [] }) {
  const router = useRouter();
  const { open } = useSidebar();

  const { width: windowWidth } = useWindowSize();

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
      <ModelSelector
        selectedModelId={selectedModelId}
        className="order-1 md:order-2"
      />

    </header>
  );
}
