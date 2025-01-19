"use client";
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import { Info } from "lucide-react";
import { DataTable } from "../share/settings/data-table";
import { columns, ShareChat } from "../share/settings/columns";
import { useState } from "react";
import { RowSelectionState } from "@tanstack/react-table";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { getSharesAndChatsByUserId } from "@/lib/db/queries";
import useSWR from "swr";
import { getSharesAndChatsForUserAction } from "@/app/(share)/actions";
import { SharedChatsSettings } from "../share/settings";
export const DataSettings = () => {

    

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-1 md:gap-0 w-full justify-center items-center">
                <p className="w-full text-left">Shared</p>
                <SharedChatsSettings/>
            </div>
            <Separator />
            <div className="flex flex-col gap-1 md:gap-0 w-full justify-center items-end">
                <p className="w-full text-left">Chats</p>
                <div className="w-full justify-between items-center flex-row flex text-muted-foreground">
                    Delete all chats forever
                    <Button variant={'destructive'}>Delete</Button>

                </div>
            </div>
        </div>
    );
};