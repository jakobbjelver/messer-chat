'use client';

import type {
  Attachment,
  ChatRequestOptions,
  CreateMessage,
  Message,
} from 'ai';
import cx from 'classnames';
import { motion } from 'framer-motion';
import type React from 'react';
import {
  useRef,
  useEffect,
  useState,
  useCallback,
  type Dispatch,
  type SetStateAction,
  type ChangeEvent,
  useMemo,
  useOptimistic,
  startTransition,
} from 'react';
import { toast } from 'sonner';
import { useLocalStorage, useWindowSize } from 'usehooks-ts';

import { cn } from '@/lib/utils';

import { ArrowUpIcon, PaperclipIcon, StopIcon } from './icons';
import { PreviewAttachment } from './preview-attachment';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { ArrowUp, BoltIcon, ChevronLeft, ChevronRight, CoinsIcon, GlobeIcon, LightbulbIcon, Paperclip, WrenchIcon, ZapIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { models } from '@/lib/ai/models';
import { BetterTooltip } from './ui/tooltip';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import useHotkeys from '@/hooks/use-hotkeys';
import { Toggle } from './ui/toggle';
import { ChatTool, ChatToolTypes } from '@/types';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';

export function ChatToolbar({
  selectedModelId,
}: {
  selectedModelId: string
}) {

  const [isExpanded, setExpanded] = useState(false)
  const [chatTools, setChatTools] = useLocalStorage<ChatTool[]>('chat-tools', []); // Use useLocalStorage

  const [canUseSearch, canUseTurbo, canUsePrice, canUseEffort] = useMemo(() => {
    const selectedModel = models.find(model => model.id === selectedModelId)

    const canUseSearch = selectedModel?.capabilities.other.includes(ChatToolTypes.WEB_SEARCH)
    const canUseTurbo = selectedModel?.capabilities.other.includes(ChatToolTypes.TURBO)
    const canUsePrice = selectedModel?.capabilities.other.includes(ChatToolTypes.PRICE)
    const canUseEffort = selectedModel?.capabilities.other.includes(ChatToolTypes.EFFORT)

    return [canUseSearch, canUseTurbo, canUsePrice, canUseEffort]
  }, [selectedModelId])

  const handleActiveChatToolChange = (isActive: boolean, tool: ChatTool) => {
    setChatTools((prev) => {
      const updatedTools = isActive
        ? [...prev, tool]
        : prev.filter((t) => t !== tool);

      return updatedTools;
    });
  };

  const handleValueChatToolChange = (tool: ChatTool) => {
    setChatTools((prev) => {
      // 1. Get the *type* of the incoming tool.  We assume the tool
      //    is an object with a *single* key (e.g., { [ChatToolTypes.EFFORT]: 'high' }).
      const toolType = Object.keys(tool)[0] as ChatToolTypes;

      // 2. Check if a tool of the same type already exists.
      const existingToolIndex = prev.findIndex(
        (existingTool) =>
          typeof existingTool === 'object' &&
          Object.keys(existingTool)[0] === toolType
      );

      // 3. Create a copy of the previous tools array.  We *must* create a new
      //    array for React to detect the state change.
      const updatedTools = [...prev];

      // 4. If the tool exists, replace it.  Otherwise, add it.
      if (existingToolIndex !== -1) {
        // Replace the existing tool at the found index.
        updatedTools[existingToolIndex] = tool;
      } else {
        // Add the new tool to the end of the array.
        updatedTools.push(tool);
      }

      return updatedTools;
    });
  };

  const { width: windowWidth } = useWindowSize();

  const isMobile = windowWidth < 768

  const effortValue = chatTools.find(
    tool => typeof tool === 'object' && tool[ChatToolTypes.EFFORT]
  ) as Record<ChatToolTypes, string> | undefined;

  if (!canUsePrice && !canUseSearch && !canUseTurbo && !canUseEffort) return null

  return (
    <div className='absolute left-2 bottom-2 grid grid-flow-col gap-1 overflow-auto'>
      <div className='bg-gradient-to-r from-muted via-muted mr-1 z-[10] '>
        <Toggle
          size={'sm'}
          className='min-w-0 m-0.5 size-8 rounded-full !bg-muted-foreground/20 ring-1 ring-muted-foreground/50'
          pressed={isExpanded}
          onPressedChange={(pressed) => setExpanded(pressed)}>
          {!isExpanded ? <ChevronRight size={18} className='scale-110' /> : <ChevronLeft size={18} className='scale-110' />}
        </Toggle>
      </div>
      {canUseSearch &&
        <Toggle
          variant="outline"
          className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
            chatTools.includes(ChatToolTypes.WEB_SEARCH) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
            isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
            isMobile && 'w-8')}
          pressed={chatTools.includes(ChatToolTypes.WEB_SEARCH)}
          onPressedChange={(pressed) => {
            handleActiveChatToolChange(pressed, ChatToolTypes.WEB_SEARCH)
          }}>
          <GlobeIcon size={18} />
          {!isMobile && 'Search'}
        </Toggle>
      }
      <ToggleGroup
        type="single"
        onValueChange={(values) => {
          handleActiveChatToolChange(values.includes(ChatToolTypes.PRICE), ChatToolTypes.PRICE)
          handleActiveChatToolChange(values.includes(ChatToolTypes.TURBO), ChatToolTypes.TURBO)
        }}>
        {canUseTurbo &&
          <ToggleGroupItem
            variant="outline"
            className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
              chatTools.includes(ChatToolTypes.TURBO) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
              isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
              isMobile && 'w-8')}
            value={ChatToolTypes.TURBO}
          >
            <ZapIcon size={18} />
            {!isMobile && 'Turbo'}
          </ToggleGroupItem>
        }
        {canUsePrice &&
          <ToggleGroupItem
            variant="outline"
            className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
              chatTools.includes(ChatToolTypes.PRICE) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
              isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
              isMobile && 'w-8')}
            value={ChatToolTypes.PRICE}
          >
            <CoinsIcon size={18} />
            {!isMobile && 'Price'}
          </ToggleGroupItem>
        }
      </ToggleGroup>
      {canUseEffort &&

        <DropdownMenu >
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full bg-transparent ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
                (effortValue?.[ChatToolTypes.EFFORT] !== 'mid' && !!effortValue?.[ChatToolTypes.EFFORT]) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
                isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
                isMobile && 'w-8')}
            >
              <LightbulbIcon size={18} />
              {!isMobile && 'Effort'}
              {!isMobile && <span className="text-[0.65rem] font-mono font-bold  bg-card/70 rounded-lg px-1.5 py-0">
                {(effortValue?.[ChatToolTypes.EFFORT] || 'mid').toUpperCase()}
              </span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-fit">
            <DropdownMenuRadioGroup
              value={effortValue?.[ChatToolTypes.EFFORT] || 'mid'}
              onValueChange={(value) => {
                handleValueChatToolChange({ [ChatToolTypes.EFFORT]: value });
              }}>
              <DropdownMenuRadioItem value="high">High</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="mid">Mid</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="low">Low</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    </div>
  );
}

