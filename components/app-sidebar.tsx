'use client';

import type { User } from 'next-auth';
import { useRouter } from 'next/navigation';

import { LoaderIcon, MesserChatIcon, PlusIcon } from '@/components/icons';
import { SidebarHistory } from '@/components/sidebar-history';
import { SidebarUserNav } from '@/components/sidebar-user-nav';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  useSidebar,
} from '@/components/ui/sidebar';
import { BetterTooltip } from '@/components/ui/tooltip';
import Link from 'next/link';
import { PenBox, Search, X } from 'lucide-react';
import { Chat, Message } from '@/lib/db/schema';
import { useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import useSWR, { mutate } from 'swr';
import { fetcher } from '@/lib/utils';
import { Input } from './ui/input';
import { revalidatePath } from 'next/cache';
import { UIMessage } from 'ai';

export type SearchResult = {
  chat: Chat;
  messages: (UIMessage & {
    highlight: string;
  })[]
};

export function AppSidebar({ user }: { user: User | undefined }) {
  const { setOpenMobile } = useSidebar();

  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [debouncedQuery] = useDebounce(searchQuery, 250); // Debounce for 300ms

  // Use SWR to fetch search results based on the debounced query
  const { data, error, isLoading } = useSWR<Array<SearchResult> | undefined>(
    debouncedQuery ? `/api/history/search?query=${encodeURIComponent(debouncedQuery)}` : null,
    fetcher
  );

  const router = useRouter()

  const searchResults = data || (searchQuery ? [] : undefined)

  useEffect(() => {
    if (searchQuery) {
      setIsTyping(true)
      const timer = setTimeout(() => {
        setIsTyping(false);
      }, 250);
      return () => clearTimeout(timer);
    } else {
      setIsTyping(false);
    }
  }, [searchQuery]);

  return (
    <Sidebar className="group-data-[side=left]:border-r-0">
      <SidebarHeader>
        <SidebarMenu>
          <div className="flex flex-row justify-between items-center">
            <Link
              href="/"
              onClick={() => {
                setOpenMobile(false);
              }}
              className="flex flex-row gap-3 items-center"
            >
              <MesserChatIcon size={19} />
            </Link>
            <BetterTooltip content="New chat" align="start">
            <Link href={'/'} onClick={() => { setOpenMobile(false); router.refresh() }}>
                <Button
                  variant="outline"
                  type="button"
                  size={'icon'}
                  className='md:size-8 size-10'
                >
                  <PenBox />
                </Button>
              </Link>
            </BetterTooltip>
          </div>
        </SidebarMenu>
      </SidebarHeader>

      <div className='p-3 flex items-center'>
        <Search size={18} className="absolute text-muted-foreground ml-2" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-grow pl-8 bg-muted"
        />
        {searchQuery && <Button onClick={() => setSearchQuery('')} variant={'ghost'} size={'icon'} className="absolute right-3 scale-75"><X /></Button>}
      </div>

      {isLoading || isTyping ?
        <div className='flex flex-grow pt-4'>
          <div className='absolute -translate-x-1/2 left-1/2'>
            <div className='animate-spin'>
              <LoaderIcon size={20} />
            </div>
          </div>
        </div>
        :
        <SidebarHistory user={user} searchResults={searchResults || null} searchQuery={searchQuery} />
      }
      <SidebarFooter className="gap-0 -mx-2">
        {user && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarUserNav user={user} />
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
