"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { ChartNoAxesCombinedIcon, Database, DatabaseIcon, GlassesIcon, GraduationCapIcon, LoaderIcon, Settings2Icon, SettingsIcon, ShareIcon, TerminalIcon } from "lucide-react";
import { Button } from "../ui/button";
import { useDialog } from "@/hooks/use-dialog";
import { BetterTooltip } from "../ui/tooltip";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger
} from "@/components/ui/tabs"
import { DialogTitle } from "@radix-ui/react-dialog";
import { GeneralSettings } from "./general";
import { DataSettings } from "./data";
import { InstructionsSettings } from "./instructions";
import { AcademiaSettings } from "./academia";
import { StatsSettings } from "./stats";
import { AdvancedSettings } from "./advanced";
import useSWR from "swr";
import { UISettings } from "@/types";
import { getSettings, saveSettings } from "@/app/(chat)/actions";
import { toast } from "sonner";

export const Settings = () => {

    const {
        data: settings,
        mutate,
        isLoading,
        error,
    } = useSWR<UISettings | null>(`/settings`, getSettings, {
        revalidateOnFocus: false,
    });

    const { open, toggleDialog } = useDialog('settings')

    const handleSave = async (updatedSettings: Partial<UISettings>) => {

        try {
            const saveSettingsPromise = saveSettings(updatedSettings)

            toast.promise(saveSettingsPromise, {
                loading: 'Saving settings...',
                success: () => {
                    const newSettings = settings && { ...settings, ...updatedSettings } || updatedSettings as UISettings

                    mutate(newSettings, { optimisticData: newSettings, revalidate: false });

                    return 'Settings saved';
                },
                error: 'Failed to save settings.',
            });

        } catch (error) {
            console.error("Failed to update share:", error);
        }

    }

    const renderLoading = () => (
        <div className="w-full h-full relative">
            <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/3">
                <LoaderIcon size={18} className="animate-spin" />
            </div>
        </div>
    )

    const sections = [
        {
            value: "general",
            name: "General",
            icon: <Settings2Icon size={16} />,
            content: <GeneralSettings />
        },
        {
            value: "data-controls",
            name: "Data",
            icon: <DatabaseIcon size={16} />,
            content: <DataSettings />
        },
        {
            value: "instructions",
            name: "Instructions",
            icon: <TerminalIcon size={16} />,
            content:
                !isLoading ? <InstructionsSettings
                    onSave={handleSave}
                    instructionsSettings={settings?.instructions} />
                    : renderLoading()
        },
        {
            value: "academia",
            name: "Academia",
            icon: <GraduationCapIcon size={16} />,
            content:
                !isLoading ? <AcademiaSettings
                    onSave={handleSave}
                    academiaSettings={settings?.academia} />
                    : renderLoading()
        },
        {
            value: "stats",
            name: "Stats",
            icon: <ChartNoAxesCombinedIcon size={16} />,
            content: <StatsSettings />
        },
        {
            value: "advanced",
            name: "Advanced",
            icon: <GlassesIcon size={16} />,
            content:
                !isLoading ? <AdvancedSettings
                    onSave={handleSave}
                    advancedSettings={settings?.advanced} />
                    : renderLoading()
        },
    ]

    return (
        <Dialog onOpenChange={toggleDialog} open={open}>
            <BetterTooltip content="Settings">
                <DialogTrigger asChild>
                    <Button
                        variant="outline"
                        size={'icon'}
                        className="relative md:size-8 size-10"
                    >
                        <SettingsIcon />
                    </Button>
                </DialogTrigger>
            </BetterTooltip>
            <DialogContent className="md:max-w-2xl w-full max-w-screen-md h-[500px] flex flex-col pr-0">
                <DialogHeader className="w-fit relative font-bold text-lg">
                    <DialogTitle>Settings</DialogTitle>
                    {false &&
                        <span className="animate-spin absolute -right-7 -top-1.5">
                            <LoaderIcon size={18} />
                        </span>}
                </DialogHeader>
                <Tabs defaultValue={sections[0].value} className="w-full h-full overflow-hidden flex flex-row gap-8 -my-8" orientation="vertical">
                    <TabsList className="flex flex-col h-fit gap-2 bg-background px-0 my-6">
                        {sections.map(({ value, name, icon, }) => (
                            <TabsTrigger key={value} className="w-full text-md px-4 py-2 rounded-md justify-start gap-2 data-[state=active]:bg-muted" value={value}>
                                {icon}
                                {name}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    {sections.map(({ value, content }) => (
                        <TabsContent key={value} value={value} className="w-full relative">
                            <div className='absolute h-6 bg-gradient-to-b top-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
                            <div className="overflow-y-scroll h-full pr-8 py-6">
                                {content}
                            </div>
                            <div className='absolute h-8 bg-gradient-to-t bottom-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />

                        </TabsContent>
                    ))}
                </Tabs>

            </DialogContent>
        </Dialog>
    );
};