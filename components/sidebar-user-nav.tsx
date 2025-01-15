'use client';
import { ChevronUp, LogOut, Moon, Sun, UserCog } from 'lucide-react';
import Image from 'next/image';
import type { User } from 'next-auth';
import { signOut } from 'next-auth/react';
import { useTheme } from 'next-themes';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import useSWR from 'swr';
import { getCurrentDataUser } from '@/app/(auth)/actions';
import { Skeleton } from './ui/skeleton';

export function SidebarUserNav({ user }: { user: User }) {
  const { setTheme, theme } = useTheme();

  const { data: dataUser, error, isLoading } = useSWR<User | null>('/api/user', getCurrentDataUser);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton className="data-[state=open]:bg-sidebar-accent bg-background data-[state=open]:text-sidebar-accent-foreground h-10">
              <Image
                src={`https://avatar.vercel.sh/${user.email}`}
                alt={user.email ?? 'User Avatar'}
                width={24}
                height={24}
                className="rounded-full"
              />
              {!isLoading ? <span className="truncate">{dataUser?.name || user.email}</span> : <Skeleton className='w-full h-6'/>}
              <ChevronUp className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            className="w-[--radix-popper-anchor-width]"
          >
            <Link href={'/admin'}>
              <DropdownMenuItem
                className="cursor-pointer justify-between"
              >
                Admin
                <UserCog />
              </DropdownMenuItem>
            </Link>

            <DropdownMenuItem
              className="cursor-pointer justify-between"
              onSelect={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {`Toggle ${theme === 'light' ? 'dark' : 'light'} mode`}
              {theme === 'light' ? <Moon /> : <Sun />}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <button
                type="button"
                className="w-full cursor-pointer justify-between"
                onClick={() => {
                  signOut({
                    redirectTo: '/',
                  });
                }}
              >
                Sign out
                <LogOut />
              </button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
