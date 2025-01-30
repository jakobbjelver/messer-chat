'use client';

import { useRouter } from 'next/navigation';
import { useWindowSize } from 'usehooks-ts';
import { ModelSelector } from '@/components/model-selector';
import { SidebarToggle } from '@/components/sidebar-toggle';
import { Button } from '@/components/ui/button';
import { BetterTooltip } from '@/components/ui/tooltip';
import { useSidebar } from './ui/sidebar';
import { File, Hand, LogInIcon, MessageSquarePlus, PenBox } from 'lucide-react';
import { AnimatePresence, motion } from "framer-motion";
import { useState } from 'react';
import { KnowledgeBase } from './knowledge-base';
import { LanguageModelUsage } from 'ai';
import { UsageCard } from './usage-card';
import { Settings } from './settings';
import { Share } from './share';
import { ShareDialog } from './share/dialog';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';
import useHotkeys from '@/hooks/use-hotkeys';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import { useTheme } from 'next-themes';
import { themes } from './theme-provider';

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
  const { open, setOpenMobile } = useSidebar();

  const { width: windowWidth } = useWindowSize();

  const router = useRouter()

  const { theme, setTheme } = useTheme()

  const switchTheme = () => {
    const [baseTheme, colorTheme] = theme?.split('-')!
    const validThemes = themes.filter(t => t.startsWith(baseTheme) && !t.endsWith(colorTheme)) // Not current, and same base
    const index = Math.floor(Math.random() * validThemes.length) // Random index, max is themes length
    const newTheme = validThemes[index]
    setTheme(newTheme) // Remain base theme, only switch color theme
  }

  const hotkeys = {
    [Hotkeys.NEW_CHAT]: () => { router.push('/'); router.refresh(); },
    [Hotkeys.SWITCH_THEME]: switchTheme,
  };

  useHotkeys(hotkeys);

  return (
    <header className="flex sticky top-0 bg-background py-2 items-center px-2 gap-1 md:gap-2 w-full">
      <SidebarToggle />
      {(!open || windowWidth < 768) && (
        <>
          <BetterTooltip content="New chat">
            <Link href={'/'} onClick={() => { setOpenMobile(false); router.refresh(); }}>
              <Button
                variant="outline"
                size={'icon'}
                className=" md:size-8 size-10"
              >
                <PenBox />
              </Button>
            </Link>
          </BetterTooltip>
        </>
      )
      }
      <div className={cn('order-2', chatId && 'ml-auto')}>
        <ShareDialog chatId={chatId} />
      </div>
      <div className={cn('order-2', !chatId && 'ml-auto')}>
        <Settings />
      </div>
      <KnowledgeBase selectedKnowledgeBaseIds={selectedKnowledgeBaseIds} />
      <UsageCard
        selectedModelId={selectedModelId}
        usage={usage}
      />
      <ModelSelector
        selectedModelId={selectedModelId}
        className="order-1"
      />
    </header >
  );
}
