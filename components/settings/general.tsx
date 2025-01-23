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
import { useState } from "react";
import { changeCurrentUserName, getCurrentDataUser } from "@/app/(auth)/actions";
import useSWR from "swr";
import { Skeleton } from "../ui/skeleton";
import { User } from "@/lib/db/schema";
import { Separator } from "../ui/separator";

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

    return (
        <div className="space-y-6">
            <div className="flex md:flex-row flex-col gap-1 md:gap-0 w-full justify-between items-center">
                <p className="w-full md:w-fit text-left text-lg">Theme</p>
                <div className="w-fit gap-2 flex items-center">
                    <Sun size={18} />
                    <Switch
                        className="data-[state=checked]:bg-muted"
                        checked={theme === 'dark'}
                        onCheckedChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    />
                    <Moon size={18} />
                </div>
            </div>
            <Separator/>
            {!isInitializing ? <div className="flex md:flex-row gap-1 md:gap-0 flex-col w-full justify-between items-center">
                <p className="w-full md:w-fit text-left text-lg">Name</p>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-3 relative">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="relative">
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