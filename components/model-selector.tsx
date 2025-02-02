'use client';

import { startTransition, useMemo, useOptimistic, useRef, useState } from 'react';

import { saveModelId } from '@/app/(chat)/actions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DEFAULT_MODEL_NAME, models } from '@/lib/ai/models';
import { cn } from '@/lib/utils';

import { CheckCircleFillIcon, ChevronDownIcon, LogoDeepseek, LogoGoogle, LogoGroq, LogoOpenAI, LogoXAI, ProviderLogo } from './icons';
import { useWindowSize } from 'usehooks-ts';
import { BrainCircuit } from 'lucide-react';
import { ModelHoverCard } from './model-hover-card';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import useHotkeys from '@/hooks/use-hotkeys';

export function ModelSelector({
  selectedModelId,
  className,
}: {
  selectedModelId: string;
} & React.ComponentProps<typeof Button>) {
  const [open, setOpen] = useState(false);
  const contentRef = useRef(null)
  const [optimisticModelId, setOptimisticModelId] =
    useOptimistic(selectedModelId);

  const selectModel = useMemo(
    () => models.find((model) => model.id === optimisticModelId),
    [optimisticModelId],
  );

  const hotkeys = {
    [Hotkeys.SELECT_MODEL]: () => { setOpen(prevOpen => !prevOpen) },
  };

  useHotkeys(hotkeys);

  const { width: windowWidth } = useWindowSize();

  const isMobile = windowWidth < 768

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        asChild
        className={cn(
          'w-fit data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
          className,
        )}
      >
        <Button variant="outline" className="md:px-2 md:h-8 grayscale">
          {isMobile ? <ProviderLogo size={15} provider={selectModel?.provider}/> : selectModel?.label}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent ref={contentRef} align="start" className="min-w-[300px]">
        {models.map((model) => (
          <ModelHoverCard contentRef={contentRef} model={model} key={model.id}>
            <DropdownMenuItem
              disabled={!model.isAvailable}
              onSelect={() => {
                setOpen(false);

                startTransition(() => {
                  setOptimisticModelId(model.id);
                  saveModelId(model.id);
                });
              }}
              className="gap-4 group/item flex flex-row justify-between items-center data-[disabled]:pointer-events-auto data-[disabled]:cursor-not-allowed cursor-pointer"
              data-active={model.id === optimisticModelId}
            >
              <div className='grid grid-flow-col gap-3 items-center'>
                <ProviderLogo provider={model.provider} />
                <div className="flex flex-col gap-1 items-start">
                  {model.label}
                  {model.shortDescription && (
                    <div className="text-xs text-muted-foreground">
                      {model.shortDescription}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-primary opacity-0 group-data-[active=true]/item:opacity-100">
                <CheckCircleFillIcon />
              </div>
            </DropdownMenuItem>
          </ModelHoverCard>
        ))}
      </DropdownMenuContent>

    </DropdownMenu>
  );
}