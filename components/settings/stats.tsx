"use client";
import { getStats } from "@/app/(chat)/actions";
import { SettingsStats } from "@/types";
import { AlertCircle, ExternalLinkIcon, Info, InfoIcon, LoaderIcon, MessageSquare } from "lucide-react";
import useSWR from "swr";
import { HeatmapCalendar } from "../ui/heatmap-calendar";
import { Separator } from "../ui/separator";
import { formatDistanceToNow } from "date-fns";
import { Button } from "../ui/button";
import Link from "next/link";
import { getChatUrl } from "@/lib/utils";

export const StatsSettings = () => {

    const {
        data: stats,
        isLoading,
        error,
    } = useSWR<SettingsStats | null>(`/stats`, getStats, {
        revalidateOnFocus: false,
    });

    if (isLoading) return (
        <div className="w-full h-full relative">
            <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/3">
                <LoaderIcon size={18} className="animate-spin" />
            </div>
        </div>
    )

    if (error) return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <AlertCircle className="text-destructive" />
            <p className="font-semibold">Something went wrong</p>
        </div>
    )

    console.log("Error loading stats: ", error)

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-row items-start justify-between">
                <div className="flex flex-col">
                    <p className="text-lg mb-5">Total</p>
                    <span>
                        <p className="font-mono text-4xl">{stats?.summaryData.totalChats}</p>
                        <p className="font-extralight text-xl">Chats</p>
                    </span>
                    <Separator className="my-7" />
                    <span>
                        <p className="font-mono text-4xl">{stats?.summaryData.totalMessages}</p>
                        <p className="font-extralight text-xl">Messages</p>
                    </span>
                </div>
                <div className="-mt-3.5 -mr-4">
                    {stats?.activityHeatmap &&
                        <HeatmapCalendar
                            activityHeatmap={stats.activityHeatmap}
                        />}
                </div>
            </div>
            <p className="text-lg">Longest chats</p>
            {stats?.chatsWithMostMessages.length && stats?.chatsWithMostMessages.length > 0 ?
                stats?.chatsWithMostMessages.map(({ chat, count }, index) => (
                    <span key={chat.id} className="flex flex-row items-center justify-evenly">
                        <p className="font-mono text-2xl w-10 text-center">
                            {index + 1}
                        </p>
                        <span key={chat.id} className="w-5/6 bg-sidebar rounded-md border border-muted py-3 px-5 inline-flex items-center gap-4 justify-between">
                            <span>
                                <MessageSquare size={18} />
                            </span>
                            <span className="space-y-0.5 w-full">
                                <p className="text-md truncate max-w-56">
                                    {chat.title}
                                </p>
                                <span className="flex w-full flex-row items-center justify-between">
                                    <p className="text-xs">
                                        {count} messages
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(chat.createdAt)[0].toUpperCase() + formatDistanceToNow(chat.createdAt).substring(1) + ' ago'}
                                    </p>
                                </span>
                            </span>
                            <Link href={getChatUrl(chat.id)} target="_blank">
                                <Button variant={'outline'} size={'sm'} className="size-9">
                                    <ExternalLinkIcon />
                                </Button>
                            </Link>

                        </span>
                    </span>
                ))
                : <div className="w-full flex items-center justify-center gap-2">
                    <InfoIcon size={16}/>
                    <p className="text-sm">No chats exist yet</p>
                </div>}
        </div>
    );
};