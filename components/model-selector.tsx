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
import { models } from '@/lib/ai/models';
import { cn } from '@/lib/utils';

import { CheckCircleFillIcon, ChevronDownIcon, LogoDeepseek, LogoGoogle, LogoGroq, LogoOpenAI, LogoXAI, ProviderLogo } from './icons';
import { useIsMounted, useLocalStorage, useReadLocalStorage, useWindowSize } from 'usehooks-ts';
import { ModelHoverCard } from './model-hover-card';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import useHotkeys from '@/hooks/use-hotkeys';
import { StarIcon } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

export function ModelSelector({
  selectedModelId,
  className,
}: {
  selectedModelId: string;
} & React.ComponentProps<typeof Button>) {
  const [open, setOpen] = useState(false);
  const contentRef = useRef(null)
  const [optimisticModelId, setOptimisticModelId] = useOptimistic(selectedModelId);
  const [favoriteModelIds, setFavoriteModelIds] = useLocalStorage<string[]>('favorite-model-ids', []); // Changed to string[]

  const selectModel = useMemo(
    () => models.find((model) => model.id === optimisticModelId),
    [optimisticModelId],
  );

  const hotkeys = {
    [Hotkeys.SELECT_MODEL]: () => { setOpen(prevOpen => !prevOpen) },
  };

  useHotkeys(hotkeys);

  const isMounted = useIsMounted()
  const { width: windowWidth } = useWindowSize();

  const isMobile = windowWidth < 768

  // Toggle a favorite (add if not present, remove if present).
  const toggleFavorite = (favorite: string) => {
    setFavoriteModelIds(prevFavorites => {
      if (prevFavorites.includes(favorite)) {  // Use includes for arrays
        return prevFavorites.filter(fav => fav !== favorite); // Use filter for removal
      } else {
        return [...prevFavorites, favorite]; // Use spread for addition
      }
    });
  };

  // Check if an item is a favorite.
  const isFavorite = (item: string): boolean => {
    return favoriteModelIds.includes(item); // Use includes
  };

  const sortedModels = useMemo(() => {
    const favorited = models.filter(model => favoriteModelIds.includes(model.id));
    const nonFavorited = models.filter(model => !favoriteModelIds.includes(model.id));
    return [...favorited, ...nonFavorited];
  }, [models, favoriteModelIds]);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        asChild
        className={cn(
          'w-fit data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
          className,
        )}
      >
        {isMounted() && <Button variant="outline" className="md:px-2 md:h-8 grayscale">
          {isMobile ? <ProviderLogo size={15} provider={selectModel?.provider} /> : selectModel?.label}
          <ChevronDownIcon />
        </Button>}
      </DropdownMenuTrigger>
      <DropdownMenuContent ref={contentRef} align="start">
        <ScrollArea className="md:h-[600px] md:w-[410px] h-96 w-screen rounded-sm pr-4">
          {sortedModels.map((model) => (
            <div key={model.id} className='flex flex-row gap-1 items-center'>
              <ModelHoverCard contentRef={contentRef} model={model}>
                <DropdownMenuItem
                  disabled={!model.isAvailable}
                  onSelect={() => {
                    setOpen(false);

                    startTransition(() => {
                      setOptimisticModelId(model.id);
                      saveModelId(model.id);
                    });
                  }}
                  className="gap-3 w-full px-3 group/item flex flex-row justify-between items-center data-[disabled]:pointer-events-auto data-[disabled]:cursor-not-allowed cursor-pointer"
                  data-active={model.id === optimisticModelId}
                >
                  <div className='grid grid-flow-col gap-3 items-center'>
                    <ProviderLogo provider={model.provider} />
                    <div className="flex flex-col gap-1 items-start">
                      {model.label}
                      {model.shortDescription && (
                        <div className="text-xs text-muted-foreground text-nowrap">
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
              <Button variant="ghost" className="size-8" onClick={() => toggleFavorite(model.id)}>
                <StarIcon className={cn("scale-125", isFavorite(model.id) ? "text-primary fill-primary" : "text-muted-foreground")} />
              </Button>
            </div>
          ))}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}