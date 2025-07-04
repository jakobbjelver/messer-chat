"use client";

import { Check, CommandIcon, Moon, OptionIcon, Sun, X } from "lucide-react";
import { Switch } from "../ui/switch";
import { useTheme } from "next-themes";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { toast } from "sonner";
import React, { useState, useEffect } from "react";
import { changeCurrentUserName, getCurrentDataUser } from "@/app/(auth)/actions";
import useSWR from "swr";
import { Skeleton } from "../ui/skeleton";
import { User } from "@/lib/db/schema";
import { Separator } from "../ui/separator";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { themes } from "../theme-provider";
import { LoadingButton } from "../ui/loading-button";
import { HotkeyCategories, Hotkeys } from "@/lib/config/hotkeys-config";
import { useOs, OSes } from "@/hooks/use-os";
import { useHasNewDeploy } from "next-deploy-notifications";

export const UserNameFormSchema = z.object({
    name: z.string()
        .min(2, {
            message: "Name must be at least 2 characters.",
        })
        .max(15, {
            message: "Name must be under 15 characters."
        }),
})

export const GeneralSettings = () => {
    const { setTheme,resolvedTheme: theme } = useTheme();
    const [isLoading, setLoading] = useState(false)
    const { data: user, error, isLoading: isInitializing, mutate } = useSWR<User | null>('/api/user', getCurrentDataUser);
    const os = useOs()
    let { version } = useHasNewDeploy({ interval: 3000000 });

    const form = useForm<z.infer<typeof UserNameFormSchema>>({
        resolver: zodResolver(UserNameFormSchema),
        defaultValues: {
            name: user?.name || '',
        },
    })
    async function onSubmit(data: z.infer<typeof UserNameFormSchema>) {
        setLoading(true)
        const success = await changeCurrentUserName(data.name)
        if (success) {
            toast.success(`Name changed to ${data.name}`)
            mutate()
        } else {
            toast.error('Failed to change name')
        }
        setLoading(false)
    }

    const isEditing = form.getValues('name') !== user?.name

    const [baseTheme, colorTheme] = theme?.split('-') ?? ['light', ''];

    const toggleTheme = () => {
        const newBaseTheme = baseTheme === 'light' ? 'dark' : 'light';
        setTheme(`${newBaseTheme}${colorTheme ? `-${colorTheme}` : ''}`);
      };

    // Helper function outside your component:
    function renderHotkey(hotkey: string) {
        const keys = hotkey.split('+');
        return keys.map((k, index) => {
            let key: string | React.JSX.Element = k
            key = k[0].toUpperCase() + k.substring(1)

            key = os === OSes.MACOS && k === 'alt' ? <OptionIcon size={14} /> : key
            key = os === OSes.MACOS && k === 'mod' ? <CommandIcon size={14} /> : key
            key = os !== OSes.MACOS && k === 'mod' ? 'Ctrl' : key

            return (
                <kbd key={k} className="inline-flex border border-b-4 flex-row min-w-9 min-h-9 text-sm  gap-1 items-center justify-center bg-gradient-to-b from-muted to-muted/40 shadow-sm rounded-md px-2 py-1">
                    {key}
                </kbd>
            )
        });
    }

    
    return (
        <div className="space-y-6 px-1">
            <div className="flex flex-row gap-0 w-full justify-between items-center">
                <p className="w-fit text-left text-lg">Appearance</p>
                <div className="w-fit gap-2 flex items-center">
                    <Sun size={18} />
                    <Switch
                        className="data-[state=checked]:bg-muted"
                        checked={theme?.startsWith('dark')}
                        onCheckedChange={toggleTheme}
                    />
                    <Moon size={18} />
                </div>
            </div>
            <Separator />
            <div className="flex flex-row gap-0 w-full justify-between items-center">
                <p className="w-fit text-left text-lg">Color theme</p>
                <div className="flex flex-row items-center gap-3">
                    <Select
                        value={theme || 'light'}
                        onValueChange={(value) => setTheme(value)}
                    >
                        <SelectTrigger className="w-[150px] relative">
                            <SelectValue />
                            <span className='absolute left-24 -translate-y-1/2 top-1/2 rounded-full size-3 bg-gradient-to-t from-primary-variant to bg-primary-alternative' />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Theme</SelectLabel>
                                <SelectItem value={baseTheme} >
                                    <span className="relative">
                                        Default
                                        <span className='absolute left-20 -translate-y-1/2 top-1/2 rounded-full size-3 bg-purple-700' />
                                    </span>
                                </SelectItem>
                                {themes.map(theme => {

                                    if (theme.startsWith('light')) return null// filter half of the themes (doubles)

                                    const colorTheme = theme.split('-')[1]

                                    if (!colorTheme) return null // 'dark' or 'light'

                                    const value = `${baseTheme}-${colorTheme}`
                                    const label = colorTheme[0].toUpperCase() + colorTheme.substring(1)
                                    return (
                                        <SelectItem key={value} value={value} >
                                            <span className="relative">
                                                {label}
                                                <span className={`${theme} absolute left-20 -translate-y-1/2 top-1/2 rounded-full size-3 bg-gradient-to-t from-primary-variant to bg-primary-alternative`} />
                                            </span>
                                        </SelectItem>
                                    )
                                })}
                            </SelectGroup>
                        </SelectContent>
                    </Select>

                </div>
            </div>
            <Separator />
            {!isInitializing ? <div className="flex flex-row w-full justify-between items-center gap-12">
                <p className="w-fit text-left text-lg">Name</p>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center justify-end gap-3 relative">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="relative w-fit">
                                    <FormControl>
                                        <Input
                                            className="pr-8"
                                            autoComplete="given-name"
                                            autoCapitalize="sentences"
                                            placeholder="Name" {...field} />
                                    </FormControl>
                                    <FormMessage className="absolute" />
                                </FormItem>
                            )}
                        />
                        <LoadingButton loading={isLoading} type="submit" variant={'outline'} size={'icon'}>
                            <Check />
                        </LoadingButton>
                        {isEditing && !isLoading && <Button type="reset" onClick={() => form.reset()} className="absolute right-14 top-1 size-8 rounded-full" variant={'ghost'}>
                            <X />
                        </Button>}
                    </form>
                </Form>
            </div>
                : <Skeleton className="w-full h-10" />}
            <Separator />
            <div className="flex flex-col gap-1 md:gap-0 w-full justify-center items-center">
                <p className="w-full text-left text-lg mb-3">Keyboard shortcuts</p>

                {
                    Object.entries(HotkeyCategories).map(([key, value]) => (
                        <React.Fragment key={key}>
                            <p className="w-full mt-4 font-semibold">{key[0].toUpperCase() + key.substring(1).replace('_', ' ')}</p>
                            {Object.entries(value).map(([key, value]) => (
                                <React.Fragment key={key}>
                                    <div className="grid grid-flow-col gap-4 my-3 items-center">
                                        <span className="flex flex-row gap-2 items-center justify-self-end">
                                            {renderHotkey(value)}
                                        </span>
                                        <p>
                                            {key.replace('TOGGLE_', '')[0] + key.replace('TOGGLE_', '').replace(/_/g, ' ').toLowerCase().substring(1)}
                                        </p>
                                    </div>
                                    <Separator className="bg-muted/70" />
                                </React.Fragment>
                            ))
                            }
                        </React.Fragment>
                    ))
                }
            </div>
            <p className="py-4 text-sm text-muted-foreground text-center break-words">Version: <span className="font-mono">{version}</span></p>
        </div>
    );
};
