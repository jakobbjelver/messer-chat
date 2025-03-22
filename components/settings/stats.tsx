"use client";
import { getStats } from "@/app/(chat)/actions";
import { SettingsStats } from "@/types";
import { AlertCircle, ExternalLinkIcon, Info, InfoIcon, MessageSquare } from "lucide-react";
import useSWR from "swr";
import { HeatmapCalendar } from "../ui/heatmap-calendar";
import { Separator } from "../ui/separator";
import { formatDistanceToNow } from "date-fns";
import { Button } from "../ui/button";
import Link from "next/link";
import { getChatUrl } from "@/lib/utils";
import { useWindowSize } from "usehooks-ts";
import { LoaderIcon } from "../icons";
import { BetterTooltip } from "../ui/tooltip";

export const StatsSettings = () => {

    const {
        data: stats,
        isLoading,
        error,
    } = useSWR<SettingsStats | null>(`/stats`, getStats, {
        revalidateOnFocus: false,
    });

    const { width: windowWidth } = useWindowSize();

    const isMobile = windowWidth < 768

    if (isLoading) return (
        <div className="w-full h-full relative">
            <div className="absolute flex left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/3">
                <span className="animate-spin">
                    <LoaderIcon size={18} />
                </span>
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

    const formatter = new Intl.NumberFormat('fr-FR'); // 'fr-FR' uses space as a thousands separator

    return (
        <div className="flex flex-col gap-2 pb-8 md:pb-0 px-1">
            <div className="flex md:flex-row flex-col md:items-start items-center justify-between">
                <p className="text-lg mb-5 md:hidden">Totals</p>
                <div className="md:flex md:flex-col grid grid-cols-5 mb-8 md:mb-0 justify-items-center">
                    <p className="text-lg mb-5 hidden md:block">Totals</p>
                    <span className="col-span-2">
                        <p className="font-mono text-4xl text-right md:text-left">{stats?.summaryData.totalChats}</p>
                        <p className="font-extralight text-xl text-right md:text-left">Chats</p>
                    </span>
                    <Separator className="md:my-7" orientation={isMobile ? 'vertical' : 'horizontal'} />
                    <span className="col-span-2">
                        <p className="font-mono text-4xl">{stats?.summaryData.totalMessages}</p>
                        <p className="font-extralight text-xl">Messages</p>
                    </span>
                </div>
                <div className="-mt-3.5 md:-mr-2.5">
                    {stats?.activityHeatmap &&
                        <HeatmapCalendar
                            activityHeatmap={stats.activityHeatmap}
                        />}
                </div>
            </div>
            <div className="bg-muted/30 w-full mb-2 rounded-md grid grid-flow-col py-3 px-1.5 -mt-2">
                <span className="col-span-2 font-semibold mx-2 md:text-base text-xs">
                    Tokens
                    <p className="text-right  md:text-2xl text-lg font-thin font-mono">{formatter.format(stats?.usageData.tokens || 0)}</p>
                </span>
                <Separator className="col-span-1 justify-self-center" orientation="vertical" />
                <BetterTooltip content={`$${stats?.usageData.spent.toString()}` || ''}>
                    <span className="col-span-2 font-semibold mx-2 md:text-base text-xs">
                        Spent
                        <p className="text-right md:text-2xl text-lg font-thin font-mono"><span className="md:text-lg text-xs font-light mr-0.5">$</span>{(stats?.usageData.spent || 0).toFixed(2)}</p>
                    </span>
                </BetterTooltip>
                <Separator className="col-span-1 justify-self-center" orientation="vertical" />
                <span className="col-span-2 font-semibold mx-2 md:text-base text-xs">
                    Response time
                    <p className="text-right md:text-2xl text-lg font-thin font-mono"><span className="md:text-xl text-sm font-light mr-0.5">{"\u223C"}</span>{((stats?.usageData.responseTime || 0) / 1000)?.toFixed(2)}<span className="font-light md:text-xl text-sm">s</span></p>
                </span>
            </div>
            <p className="text-lg">Longest chats</p>
            {stats?.chatsWithMostMessages.length && stats?.chatsWithMostMessages.length > 0 ?
                stats?.chatsWithMostMessages.map(({ chat, count }, index) => (
                    <span key={chat.id} className="flex flex-row items-center justify-evenly">
                        <p className="font-mono text-2xl w-10 text-center">
                            {index + 1}
                        </p>
                        <span key={chat.id} className="md:w-5/6 w-11/12 bg-sidebar rounded-md border border-muted md:py-3 py-2 md:px-5 px-3 inline-flex items-center gap-4 justify-between">
                            <span>
                                <MessageSquare size={18} />
                            </span>
                            <span className="space-y-0.5 w-full">
                                <p className="text-md truncate md:max-w-56 max-w-44">
                                    {chat.title}
                                </p>
                                <span className="flex w-full flex-row items-center justify-between">
                                    <p className="md:text-xs text-[0.65rem]">
                                        {count} messages
                                    </p>
                                    <p className="md:text-xs text-[0.65rem] text-muted-foreground">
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
                    <InfoIcon size={16} />
                    <p className="text-sm">No chats exist yet</p>
                </div>}
        </div>
    );
};