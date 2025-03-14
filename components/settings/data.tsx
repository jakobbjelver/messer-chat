"use client";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { SharedChatsSettings } from "../share/settings";
import { Trash } from "lucide-react";
import { clearCookies } from "@/app/(chat)/actions";
import { LoadingButton } from "../ui/loading-button";
import { useState } from "react";
import { toast } from "sonner";
export const DataSettings = () => {

    const clearCache = async () => {
        if (typeof window === 'undefined') return;

        window.localStorage.clear();

        await clearCookies()

        toast.success("Cleared cache")
    }

    return (
        <div className="space-y-4 px-1">
            <div className="flex flex-col gap-1 md:gap-0 w-full justify-center items-center">
                <p className="w-full text-left text-lg">Shared chats</p>
                <SharedChatsSettings />
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-1 md:gap-0">
                <div className="grid grid-cols-1">
                    <p className="text-lg">Delete chats</p>
                    <p className="text-muted-foreground">Delete all chats forever</p>
                </div>
                <div className="place-content-center justify-self-end">
                    <Button variant={'destructive'} disabled={true} className="w-32"> {/** TODO */}
                        <Trash />
                        Delete
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-1 md:gap-0">
                <div className="grid grid-cols-1">
                    <p className="text-lg">Clear cache</p>
                    <p className="text-muted-foreground">Remove temporary storage</p>
                </div>
                <div className="place-content-center justify-self-end">
                    <Button onClick={clearCache} variant={'destructive'} className="w-32">
                        <Trash />
                        Clear
                    </Button>
                </div>

            </div>
        </div>
    );
};