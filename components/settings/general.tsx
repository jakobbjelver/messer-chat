"use client";

import { Check, LoaderIcon, Moon, Sun, X } from "lucide-react";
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
import { useState, useEffect } from "react";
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
    const { setTheme, theme } = useTheme();
    const [isLoading, setLoading] = useState(false)
    const { data: user, error, isLoading: isInitializing, mutate } = useSWR<User | null>('/api/user', getCurrentDataUser);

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

    const baseTheme = (theme?.split('-')[1] ? theme?.split('-')[0] : theme) || 'light'
    const colorTheme = theme?.split('-')[1]

    const toggleTheme = () => {
        const nextTheme = baseTheme === 'dark' ? 'light' : 'dark'
        const fullTheme = colorTheme ? `${nextTheme}-${colorTheme}` : nextTheme
        setTheme(fullTheme)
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
                        <Button type="submit" disabled={isLoading} variant={'outline'} size={'icon'}>
                            {isLoading ? <span className="animate-spin">
                                <LoaderIcon />
                            </span> :
                                <Check />
                            }
                        </Button>
                        {isEditing && !isLoading && <Button type="reset" onClick={() => form.reset()} className="absolute right-14 top-1 size-8 rounded-full" variant={'ghost'}>
                            <X />
                        </Button>}
                    </form>
                </Form>
            </div>
                : <Skeleton className="w-full h-10" />}
        </div>
    );
};