'use client';

import { isToday, isYesterday, subMonths, subWeeks } from 'date-fns';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import type { User } from 'next-auth';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import useSWRInfinite from 'swr/infinite'
import { debounce } from 'lodash'; // Import debounce from lodash

import { LoaderIcon, MoreHorizontalIcon, TrashIcon } from '@/components/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import type { Chat } from '@/lib/db/schema';
import { fetcher, findMessageTextContentInSearchResult } from '@/lib/utils';
import { Check, Ellipsis, PenBox, Pin, PinOff, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { SearchResult } from './app-sidebar';
import { Badge } from './ui/badge';
import { BetterTooltip } from './ui/tooltip';
import { useOnClickOutside } from 'usehooks-ts'
import useSWR from 'swr';

type GroupedChats = {
  today: Chat[];
  yesterday: Chat[];
  lastWeek: Chat[];
  lastMonth: Chat[];
  older: Chat[];
};

const SearchPreview = ({ text, query, matchCount }: { text: string, query: string, matchCount: number }) => {

  // Find the index of the query in the text
  const index = text.toLowerCase().indexOf(query.toLowerCase());

  // If the query is not found, return the entire text
  if (index === -1 || !query) {
    return (
      <div className='flex flex-row items-center justify-between w-full overflow-hidden bg-card/30 px-3 py-2 rounded-md gap-2'>
        <span className='text-xs font-normal truncate'>{text.substring(0, 40) || '—'}</span>
        <Badge variant={'outline'} className='font-mono'>{matchCount}</Badge>
      </div>
    );
  }

  // Calculate the start and end indices for the preview
  const start = Math.max(0, index - 15); // 15 characters before the query
  const end = Math.min(text.length, index + query.length + 15); // 15 characters after the query

  // Get the substring for the preview
  const preview = "..." + text.substring(start, end) + " ...";

  // Highlight the query in the preview
  const highlightedPreview = preview.replace(
    new RegExp(`(${query})`, 'gi'), // Case insensitive match
    '<strong>$1</strong>' // Wrap the query in <strong> tags
  );

  return (
    <div className='flex flex-row items-center justify-between w-full bg-card/30 px-3 py-2 rounded-md gap-2'>
      <span className='text-xs font-normal' dangerouslySetInnerHTML={{ __html: highlightedPreview }} />
      <Badge variant={'outline'} className='font-mono'>{matchCount}</Badge>
    </div>
  );
};

const ChatItem = ({
  chat,
  isActive,
  onDelete,
  onEdit,
  onPin,
  setOpenMobile,
  searchPreview,
}: {
  chat: Chat;
  isActive: boolean;
  onDelete: (chatId: string) => void;
  onEdit: (chatId: string, newTitle: string) => void;
  onPin: (chat: Chat) => void;
  setOpenMobile: (open: boolean) => void;
  searchPreview?: React.ReactNode;
}) => {

  const [isEditing, setEditing] = useState<boolean>(false)
  const [title, setTitle] = useState<string>(chat.title)

  const ref = useRef(null)

  // Closes editing when clicked outside
  useOnClickOutside(ref, () => setEditing(false))

  return (
    <SidebarMenuItem ref={ref}>
      <BetterTooltip content={chat.title} side='right' className='text-xs'>
        <SidebarMenuButton asChild isActive={isActive}>
          {!isEditing ?
            <Link href={`/chat/${chat.id}`} className='grid h-fit' onClick={() => setOpenMobile(false)}>
              <span>{chat.title}</span>
              {searchPreview}
            </Link>
            : <>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className='pr-16 h-9 pl-1.5'
              />
              <Button onClick={() => { onEdit(chat.id, title); setEditing(false) }} variant={'outline'} size={'icon'} className='absolute right-8 size-6 top-1.5'>
                <Check />
              </Button>
              <Button onClick={() => setEditing(false)} variant={'outline'} size={'icon'} className='absolute right-1 size-6 top-1.5'>
                <X />
              </Button>
            </>}

        </SidebarMenuButton>
      </BetterTooltip>
      {
        !isEditing && <DropdownMenu modal={true}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuAction
              className={`data-[state=open]:bg-sidebar-accent ${isActive ? 'hover:bg-sidebar' : ''} bg-backgrounddata-[state=open]:text-sidebar-accent-foreground mr-0.5 mt-0.5`}
              showOnHover={!isActive}
            >
              <Ellipsis size={22}/>
              <span className="sr-only">More</span>
            </SidebarMenuAction>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="bottom" align="end">
            <DropdownMenuItem
              className="cursor-pointer"
              onSelect={() => onPin(chat)}
            >
              {chat.isPinned ? <PinOff /> : <Pin />}
              <span>{chat.isPinned ? 'Unpin' : 'Pin'}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer"
              onSelect={() => setEditing(true)}
            >
              <PenBox />
              <span>Edit</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:bg-destructive/15 focus:text-destructive dark:text-red-500"
              onSelect={() => onDelete(chat.id)}
            >
              <TrashIcon />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }

    </SidebarMenuItem >
  )
}

export function SidebarHistory({ user, searchResults, searchQuery }: { user: User | undefined, searchResults: SearchResult[] | null, searchQuery: string }) {
  const { setOpenMobile } = useSidebar();
  const { id } = useParams();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const router = useRouter();

  const PAGINATION = 20

  // Function to get the key for each page
  const getKey = (pageIndex: number, previousPageData: Chat[] | null) => {
    // If there is no previous page data or the previous page is empty, return null to stop fetching
    if (previousPageData && !previousPageData.length) return null;
    return user ? `/api/history?page=${pageIndex}&limit=${PAGINATION}` : null; // Adjust the API endpoint as needed
  };

  const searchChats = searchResults?.map(result => result.chat)

  const isSearching = !!searchChats



  // Use SWR Infinite for pagination
  const {
    data,
    error,
    size,
    setSize,
    isLoading,
    mutate,
    isValidating
  }
    = useSWRInfinite<Chat[]>(
      getKey,
      fetcher,
      {
        revalidateAll: !isSearching
      }
    );

  // Use SWR Infinite for pagination
  const {
    data: pinnedData,
    error: pinnedError,
    isLoading: isPinnedLoading,
    mutate: mutatePinned,
  }
    = useSWR<Chat[]>(
      '/api/history?pinned=true',
      fetcher,
    );

  const pinnedChats = pinnedData ? ([] as Chat[]).concat(...pinnedData).filter((chat, index, self) =>
    index === self.findIndex((c) => c.id === chat.id)
  ) : [];

  // Remove pinned from regular chats
  const dataChats = data ? ([] as Chat[]).concat(...data).filter((chat, index, self) =>
    index === self.findIndex((c) => c.id === chat.id) && !chat.isPinned
  ) : [];

  // Flatten the data array and ensure uniqueness
  const history: Chat[] = searchChats || dataChats

  // Scroll detection to load more chats
  // Can't be loading or in "search mode"
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;
    if (!isLoading && !isSearching && scrollHeight - scrollTop <= clientHeight + 50) {
      setSize(size + 1); // Load more chats
    }
  };

  const handleDelete = async () => {
    const deletePromise = fetch(`/api/chat?id=${deleteId}`, {
      method: 'DELETE',
    });

    toast.promise(deletePromise, {
      loading: 'Deleting chat...',
      success: () => {
        mutate((currentData) => {
          // Flatten the current data
          const flattenedData = currentData ? ([] as Chat[]).concat(...currentData) : [];

          // Filter out the chat with the deleted id
          const updatedData = flattenedData.filter((h) => h.id !== deleteId);
          // Return the updated data in the same structure as before
          const pages = [];
          const pageSize = PAGINATION; // Assuming each page has 10 items
          for (let i = 0; i < Math.ceil(updatedData.length / pageSize); i++) {
            pages.push(updatedData.slice(i * pageSize, (i + 1) * pageSize));
          }
          return pages; // Return the new pages structure
        });
        return 'Chat deleted';
      },
      error: 'Failed to delete chat',
    });

    setShowDeleteDialog(false);

    if (deleteId === id) {
      router.push('/');
    }
  };

  const handleEdit = async (editId: string, newTitle: string) => {
    const editPromise = fetch(`/api/chat?id=${editId}`, {
      method: 'PUT',
      body: JSON.stringify({ title: newTitle }), // Send the new title in the request body
    });

    toast.promise(editPromise, {
      loading: 'Editing chat...',
      success: () => {
        mutatePinned()
        mutate((currentData) => {
          // Flatten the current data
          const flattenedData = currentData ? ([] as Chat[]).concat(...currentData) : [];

          // Update the title in the history
          const updatedData = flattenedData.map((h) =>
            h.id === editId ? { ...h, title: newTitle } : h
          );

          // Return the updated data in the same structure as before
          const pages = [];
          const pageSize = PAGINATION; // Assuming each page has 10 items
          for (let i = 0; i < Math.ceil(updatedData.length / pageSize); i++) {
            pages.push(updatedData.slice(i * pageSize, (i + 1) * pageSize));
          }
          return pages; // Return the new pages structure
        });
        return 'Chat edited';
      },
      error: 'Failed to edit chat',
    });
  };

  const togglePin = async (chat: Chat) => {
    const editPromise = fetch(`/api/chat/?id=${chat.id}`, {
      method: 'PUT',
      body: JSON.stringify({ isPinned: !chat.isPinned }), // Send the new title in the request body
    });

    toast.promise(editPromise, {
      loading: `${chat.isPinned ? 'Unpinning' : 'Pinning'} chat...`,
      success: () => {
        mutatePinned()
        mutate((currentData) => {
          // Flatten the current data
          const flattenedData = currentData ? ([] as Chat[]).concat(...currentData) : [];

          // Update the title in the history
          const updatedData = flattenedData.map((h) =>
            h.id === chat.id ? { ...h, isPinned: !chat.isPinned } : h
          );

          // Return the updated data in the same structure as before
          const pages = [];
          const pageSize = PAGINATION; // Assuming each page has 10 items
          for (let i = 0; i < Math.ceil(updatedData.length / pageSize); i++) {
            pages.push(updatedData.slice(i * pageSize, (i + 1) * pageSize));
          }
          return pages; // Return the new pages structure
        });
        return `Chat ${chat.isPinned ? 'unpinned' : 'pinned'}`;
      },
      error: 'Failed to toggle pin',
    });
  };

  if (!user) {
    return (
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <div className="text-zinc-500 w-full flex flex-row justify-center items-center text-sm gap-2 text-center">
              Login to save and revisit previous chats.
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    );
  }

  if (isLoading) {
    return (
      <SidebarContent>
        <SidebarGroup>
          <div className="px-2 pb-3 pt-4 text-xs text-sidebar-foreground/50">
            Today
          </div>
          <SidebarGroupContent>
            <div className="flex flex-col gap-1">
              {[64, 52, 73, 39, 67, 61, 79, 45].map((item) => (
                <div
                  key={item}
                  className="rounded-md h-8 flex gap-2 px-2 items-center"
                >
                  <div
                    className="h-4 rounded-md flex-1 max-w-[--skeleton-width] bg-sidebar-accent-foreground/10"
                    style={
                      {
                        '--skeleton-width': `${item}%`,
                      } as React.CSSProperties
                    }
                  />
                </div>
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    );
  }

  if (history?.length === 0) {
    return (
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <div className="text-zinc-500 w-full flex flex-row justify-center items-center text-center text-sm gap-2">
              {searchResults ? 'No search results found.' : 'Your conversations will appear here once you start chatting.'}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    );
  }

  const groupChatsByDate = (chats: Chat[]): GroupedChats => {
    const now = new Date();
    const oneWeekAgo = subWeeks(now, 1);
    const oneMonthAgo = subMonths(now, 1);

    return chats.reduce(
      (groups, chat) => {
        const chatDate = new Date(chat.createdAt);

        if (isToday(chatDate)) {
          groups.today.push(chat);
        } else if (isYesterday(chatDate)) {
          groups.yesterday.push(chat);
        } else if (chatDate > oneWeekAgo) {
          groups.lastWeek.push(chat);
        } else if (chatDate > oneMonthAgo) {
          groups.lastMonth.push(chat);
        } else {
          groups.older.push(chat);
        }

        return groups;
      },
      {
        today: [],
        yesterday: [],
        lastWeek: [],
        lastMonth: [],
        older: [],
      } as GroupedChats,
    );
  };

  return (
    <>
      <SidebarContent onScroll={handleScroll}>
        <SidebarGroup>
          <SidebarGroupContent  >
            <SidebarMenu className='relative'>
              {history &&
                (() => {
                  const groupedChats = groupChatsByDate(history);

                  return (
                    <>
                      <div className='bg-gradient-to-b from-sidebar h-8 -mt-10 sticky top-0 left-0 z-10' />

                      {pinnedChats.length > 0 && (
                        <>
                          <div className="px-2 py-1 text-xs text-sidebar-foreground/50 mt-4 inline-flex items-center gap-0.5">
                          <Pin size={12}/>
                            Pinned
                          </div>
                          {pinnedChats.map((chat) => (
                            <ChatItem
                              key={chat.id}
                              chat={chat}
                              isActive={chat.id === id}
                              onDelete={(chatId) => {
                                setDeleteId(chatId);
                                setShowDeleteDialog(true);
                              }}
                              onEdit={handleEdit}
                              setOpenMobile={setOpenMobile}
                              onPin={togglePin}
                              searchPreview={
                                searchResults && <SearchPreview
                                  text={findMessageTextContentInSearchResult(searchResults, chat.id)}
                                  query={searchQuery}
                                  matchCount={searchResults.find(result => result.chat.id === chat.id)?.messages.length || 0}
                                />
                              }
                            />
                          ))}
                        </>
                      )}

                      {groupedChats.today.length > 0 && (
                        <>
                          <div className="px-2 py-1 text-xs text-sidebar-foreground/50 mt-4">
                            Today
                          </div>
                          {groupedChats.today.map((chat) => (
                            <ChatItem
                              key={chat.id}
                              chat={chat}
                              isActive={chat.id === id}
                              onDelete={(chatId) => {
                                setDeleteId(chatId);
                                setShowDeleteDialog(true);
                              }}
                              onEdit={handleEdit}
                              setOpenMobile={setOpenMobile}
                              onPin={togglePin}
                              searchPreview={
                                searchResults && <SearchPreview
                                  text={findMessageTextContentInSearchResult(searchResults, chat.id)}
                                  query={searchQuery}
                                  matchCount={searchResults.find(result => result.chat.id === chat.id)?.messages.length || 0}
                                />
                              }
                            />
                          ))}
                        </>
                      )}

                      {groupedChats.yesterday.length > 0 && (
                        <>
                          <div className="px-2 py-1 text-xs text-sidebar-foreground/50 mt-4">
                            Yesterday
                          </div>
                          {groupedChats.yesterday.map((chat) => (
                            <ChatItem
                              key={chat.id}
                              chat={chat}
                              isActive={chat.id === id}
                              onDelete={(chatId) => {
                                setDeleteId(chatId);
                              }}
                              onEdit={handleEdit}
                              onPin={togglePin}
                              setOpenMobile={setOpenMobile}
                              searchPreview={
                                searchResults && <SearchPreview
                                  text={findMessageTextContentInSearchResult(searchResults, chat.id)}
                                  query={searchQuery}
                                  matchCount={searchResults.find(result => result.chat.id === chat.id)?.messages.length || 0}
                                />
                              }
                            />
                          ))}
                        </>
                      )}

                      {groupedChats.lastWeek.length > 0 && (
                        <>
                          <div className="px-2 py-1 text-xs text-sidebar-foreground/50 mt-4">
                            Last 7 days
                          </div>
                          {groupedChats.lastWeek.map((chat) => (
                            <ChatItem
                              key={chat.id}
                              chat={chat}
                              isActive={chat.id === id}
                              onDelete={(chatId) => {
                                setDeleteId(chatId);
                                setShowDeleteDialog(true);
                              }}
                              onEdit={handleEdit}
                              onPin={togglePin}
                              setOpenMobile={setOpenMobile}
                              searchPreview={
                                searchResults && <SearchPreview
                                  text={findMessageTextContentInSearchResult(searchResults, chat.id)}
                                  query={searchQuery}
                                  matchCount={searchResults.find(result => result.chat.id === chat.id)?.messages.length || 0}
                                />
                              }
                            />
                          ))}
                        </>
                      )}

                      {groupedChats.lastMonth.length > 0 && (
                        <>
                          <div className="px-2 py-1 text-xs text-sidebar-foreground/50 mt-4">
                            Last 30 days
                          </div>
                          {groupedChats.lastMonth.map((chat) => (
                            <ChatItem
                              key={chat.id}
                              chat={chat}
                              isActive={chat.id === id}
                              onDelete={(chatId) => {
                                setDeleteId(chatId);
                                setShowDeleteDialog(true);
                              }}
                              onEdit={handleEdit}
                              onPin={togglePin}
                              setOpenMobile={setOpenMobile}
                              searchPreview={
                                searchResults && <SearchPreview
                                  text={findMessageTextContentInSearchResult(searchResults, chat.id)}
                                  query={searchQuery}
                                  matchCount={searchResults.find(result => result.chat.id === chat.id)?.messages.length || 0}
                                />
                              }
                            />
                          ))}
                        </>
                      )}

                      {groupedChats.older.length > 0 && (
                        <>
                          <div className="px-2 py-1 text-xs text-sidebar-foreground/50 mt-6">
                            Older
                          </div>
                          {groupedChats.older.map((chat) => (
                            <ChatItem
                              key={chat.id}
                              chat={chat}
                              isActive={chat.id === id}
                              onDelete={(chatId) => {
                                setDeleteId(chatId);
                                setShowDeleteDialog(true);
                              }}
                              onEdit={handleEdit}
                              onPin={togglePin}
                              setOpenMobile={setOpenMobile}
                              searchPreview={
                                searchResults && <SearchPreview
                                  text={findMessageTextContentInSearchResult(searchResults, chat.id)}
                                  query={searchQuery}
                                  matchCount={searchResults.find(result => result.chat.id === chat.id)?.messages.length || 0}

                                />
                              }
                            />
                          ))}
                        </>
                      )}
                      {isValidating && <div className='absolute -translate-x-1/2 left-1/2 -bottom-5'>
                        <div className='animate-spin'>
                          <LoaderIcon size={20} />
                        </div>
                      </div>}
                      <div className='bg-gradient-to-t from-sidebar h-10 -mb-0 sticky bottom-0 left-0 z-10' />
                    </>
                  );
                })()}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog} >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                chat and remove it from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>
                Continue
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SidebarContent>

    </>
  );
}
