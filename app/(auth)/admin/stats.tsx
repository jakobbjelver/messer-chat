"use client";
import { getStats } from "@/app/(chat)/actions";
import { AdminStats, SettingsStats } from "@/types";
import { AlertCircle, BrainCircuit, ExternalLinkIcon, Info, InfoIcon, MessageSquare } from "lucide-react";
import useSWR from "swr";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { getChatUrl } from "@/lib/utils";
import { useToggle, useWindowSize } from "usehooks-ts";
import { Separator } from "@/components/ui/separator";
import { HeatmapCalendar } from "@/components/ui/heatmap-calendar";
import { BetterTooltip } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { LoaderIcon, ProviderLogo } from "@/components/icons";
import { getAdminStats } from "../actions";
import Image from "next/image";
import { ModelProvider, models } from "@/lib/ai/models";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export const Stats = () => {

    const {
        data: stats,
        isLoading,
        error,
    } = useSWR<AdminStats | null>(`/admin-stats`, getAdminStats, {
        revalidateOnFocus: false,
    });

    const { width: windowWidth } = useWindowSize();

    const [showAllModels, toggleShowAllModels] = useToggle(false)

    console.log("showAllModels", showAllModels)

    const isMobile = windowWidth < 768

    if (isLoading) return (
        <div className="w-full h-full min-h-screen relative">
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

    const formatter = new Intl.NumberFormat('fr-FR'); // 'fr-FR' uses space as a thousands separator

    const findModelProvider = ({ id, label, provider }: { id?: string, label: string, provider?: ModelProvider }) => {

        let modelProvider: ModelProvider | undefined = undefined

        if (provider) {
            modelProvider = provider
        }

        if (id) {
            modelProvider = models.find((model) => model.id === id)?.provider
        }

        if (label) {
            modelProvider = models.find((model) => model.label === label)?.provider
        }

        return modelProvider
    }

    const filteredModels = stats?.features.popularModels.filter((model) => {
        if (showAllModels) {
            return true;
        } else {
           // Use some() instead of find().  Also check label.
           return models.some(m => m.id === model.id || m.label === model.label);
        }
    })

    return (
        <div className="flex flex-col gap-2 pb-8 md:pb-0 px-1">
            <div className="flex md:flex-row flex-col md:items-start items-center justify-between">
                <p className="text-lg mb-5 md:hidden">Totals</p>
                <div className="md:flex md:flex-col grid grid-cols-5 mb-8 md:mb-0 justify-items-center">
                    <p className="text-lg mb-5 hidden md:block">Totals</p>
                    <span className="col-span-2">
                        <p className="font-mono text-4xl text-right md:text-left">{stats?.usage.totalChats}</p>
                        <p className="font-extralight text-xl text-right md:text-left">Chats</p>
                    </span>
                    <Separator className="md:my-7" orientation={isMobile ? 'vertical' : 'horizontal'} />
                    <span className="col-span-2">
                        <p className="font-mono text-4xl">{stats?.usage.totalMessages}</p>
                        <p className="font-extralight text-xl">Messages</p>
                    </span>
                </div>
                <div className="md:flex md:flex-col grid grid-cols-5 mb-8 md:mb-0 justify-items-center">
                    <span className="col-span-2 md:mt-12">
                        <p className="font-mono text-4xl text-right md:text-left">{stats?.features.totalKnowledgeBases}</p>
                        <p className="font-extralight text-sm pt-1.5 pb-0.5 text-right md:text-left">Knowledge bases</p>
                    </span>
                    <Separator className="md:my-7" orientation={isMobile ? 'vertical' : 'horizontal'} />
                    <span className="col-span-2 justify-self-start">
                        <p className="font-mono text-4xl">{stats?.features.totalShares}</p>
                        <p className="font-extralight text-xl">Shares</p>
                    </span>
                </div>
                <div className="md:flex md:flex-col grid grid-cols-5 mb-8 md:mb-0 justify-items-center">
                    <span className="col-span-2 md:mt-12">
                        <p className="font-mono text-4xl text-right md:text-left">{stats?.users.usersCount}</p>
                        <p className="font-extralight text-xl text-right md:text-left">Users</p>
                    </span>
                    <Separator className="md:my-7" orientation={isMobile ? 'vertical' : 'horizontal'} />
                    <span className="col-span-2">
                        <p className="font-mono text-4xl">{models.length}</p>
                        <p className="font-extralight text-xl">Models</p>
                    </span>
                </div>
                <div className="-mt-3.5 md:-mr-2.5 min-h-[330px]">
                    {stats?.users.activityHeatmap &&
                        <HeatmapCalendar
                            activityHeatmap={stats.users.activityHeatmap}
                        />}
                </div>
            </div>
            <div className="bg-muted/30 w-full mb-2 rounded-md grid md:grid-flow-col max-sm:grid-cols-4 gap-4 md:gap-0 py-3 px-1.5 -mt-2 ">
                <span className="col-span-2 font-semibold mx-2 md:text-base text-sm">
                    Tokens
                    <p className="text-right md:text-2xl text-xl font-thin font-mono">{formatter.format(stats?.usage.totalTokens || 0)}</p>
                </span>
                {!isMobile && <Separator className="col-span-1 justify-self-center" orientation="vertical" />}
                <span className="col-span-2 font-semibold mx-2 md:text-base text-sm">
                    Conversation ratio
                    <p className="text-right md:text-2xl text-xl font-thin font-mono">{stats?.usage.conversationRatio}</p>
                </span>
                {!isMobile && <Separator className="col-span-1 justify-self-center" orientation="vertical" />}
                <BetterTooltip content={`$${stats?.usage.totalCost.toString()}` || ''}>
                    <span className="col-span-2 font-semibold mx-2 md:text-base text-sm">
                        Spent
                        <p className="text-right md:text-2xl text-xl font-thin font-mono"><span className="!text-base font-light mr-0.5">$ </span>{(stats?.usage.totalCost || 0).toFixed(2)}</p>
                    </span>
                </BetterTooltip>
                {!isMobile && <Separator className="col-span-1 justify-self-center" orientation="vertical" />}
                <span className="col-span-2 font-semibold mx-2 md:text-base text-sm">
                    Response time
                    <p className="text-right md:text-2xl text-xl font-thin font-mono"><span className="!text-base font-light mr-0.5">{"\u223C"}</span>{((stats?.usage.averageResponseTime || 0) / 1000)?.toFixed(2)}<span className="font-light text-xl"> s</span></p>
                </span>
            </div>
            <div className="grid md:grid-cols-2 grid-cols-1 md:gap-4 gap-10 mt-4">
                <div className="space-y-4">
                    <p className="text-lg ml-10 md:ml-0">Active users today</p>
                    {stats?.users.activeUsersToday && stats?.users.activeUsersToday.length > 0 ?
                        stats?.users.activeUsersToday.map(({ user: { id, name }, messageCount }, index) => (
                            <span key={id} className="flex flex-row items-center justify-evenly">
                                <p className="font-mono text-2xl w-10 text-center">
                                    {index + 1}
                                </p>
                                <span key={id} className="md:w-5/6 w-11/12 bg-sidebar rounded-md border border-muted md:py-3 py-2 md:px-5 px-3 inline-flex items-center gap-4 justify-between">
                                    <span>
                                        <Image
                                            src={`https://avatar.vercel.sh/${name}`}
                                            alt={name ?? 'User Avatar'}
                                            width={24}
                                            height={24}
                                            className="rounded-full"
                                        />
                                    </span>
                                    <span className="space-y-0.5 w-full">
                                        <p className="text-md truncate md:max-w-56 max-w-44">
                                            {name}
                                        </p>
                                        <span className="flex w-full flex-row items-center justify-between">
                                            <p className="md:text-xs text-[0.65rem]">
                                                {messageCount} messages
                                            </p>
                                        </span>
                                    </span>
                                </span>
                            </span>
                        ))
                        : <div className="w-full flex items-center justify-center gap-2">
                            <InfoIcon size={16} />
                            <p className="text-sm">No active users today</p>
                        </div>}
                    <p className="text-lg ml-10 md:ml-0">Most active users</p>
                    {stats?.users.mostActiveUsers && stats?.users.mostActiveUsers.length > 0 ?
                        stats?.users.mostActiveUsers.map(({ user: { id, name }, messageCount }, index) => (
                            <span key={id} className="flex flex-row items-center justify-evenly">
                                <p className="font-mono text-2xl w-10 text-center">
                                    {index + 1}
                                </p>
                                <span key={id} className="md:w-5/6 w-11/12 bg-sidebar rounded-md border border-muted md:py-3 py-2 md:px-5 px-3 inline-flex items-center gap-4 justify-between">
                                    <span>
                                        <Image
                                            src={`https://avatar.vercel.sh/${name}`}
                                            alt={name ?? 'User Avatar'}
                                            width={24}
                                            height={24}
                                            className="rounded-full"
                                        />
                                    </span>
                                    <span className="space-y-0.5 w-full">
                                        <p className="text-md truncate md:max-w-56 max-w-44">
                                            {name}
                                        </p>
                                        <span className="flex w-full flex-row items-center justify-between">
                                            <p className="md:text-xs text-[0.65rem]">
                                                {messageCount} messages
                                            </p>
                                        </span>
                                    </span>
                                </span>
                            </span>
                        ))
                        : <div className="w-full flex items-center justify-center gap-2">
                            <InfoIcon size={16} />
                            <p className="text-sm">No active users yet</p>
                        </div>}
                </div>
                <div className="space-y-4">
                    <div className="flex md:flex-row flex-col justify-between md:items-center">
                        <p className="text-lg ml-10 md:ml-0">Most popular models</p>
                        <div className="flex items-center space-x-2 w-full md:w-fit justify-end mr-2">
                            <Switch onCheckedChange={toggleShowAllModels} id="show-all-models" />
                            <Label htmlFor="show-all-models">Show old</Label>
                        </div>
                    </div>
                    {filteredModels && filteredModels.length > 0 ?
                        filteredModels.map(({ id, provider, label, count }, index) => {
                            const modelProvider = findModelProvider({ id, provider, label })
                            return (
                                <span key={id || label || index} className="flex flex-row items-center justify-evenly">
                                    <p className="font-mono text-2xl w-10 text-center">
                                        {index + 1}
                                    </p>
                                    <span key={id} className="md:w-5/6 w-11/12 bg-sidebar rounded-md border border-muted md:py-3 py-2 md:px-5 px-3 inline-flex items-center gap-4 justify-between">
                                        <span>
                                            {modelProvider ? <ProviderLogo provider={modelProvider} /> : <BrainCircuit size={18} />}
                                        </span>
                                        <span className="space-y-0.5 w-full">
                                            <p className="text-md truncate md:max-w-56 max-w-44">
                                                {label}
                                            </p>
                                            <span className="flex w-full flex-row items-center justify-between">
                                                <p className="md:text-xs text-[0.65rem]">
                                                    {count} messages
                                                </p>
                                            </span>
                                        </span>
                                    </span>
                                </span>
                            )
                        })
                        : <div className="w-full flex items-center justify-center gap-2">
                            <InfoIcon size={16} />
                            <p className="text-sm">No chats exist yet</p>
                        </div>}
                </div>
            </div>

        </div>
    );
};