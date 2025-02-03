"use client";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { SharedChatsSettings } from "../share/settings";
import { Trash } from "lucide-react";
export const DataSettings = () => {

    return (
        <div className="space-y-4 px-1">
            <div className="flex flex-col gap-1 md:gap-0 w-full justify-center items-center">
                <p className="w-full text-left text-lg">Shared chats</p>
                <SharedChatsSettings />
            </div>
            <Separator />
            <div className="flex flex-col gap-1 md:gap-0 w-full justify-center items-end">
                <p className="w-full text-left text-lg">Delete chats</p>
                <div className="w-full justify-between items-center flex-row flex text-muted-foreground">
                    Delete all chats forever
                    <Button variant={'destructive'} disabled={true}> {/** TODO */}
                        <Trash />
                        Delete
                    </Button>
                </div>
            </div>
        </div>
    );
};