"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { BrainCircuitIcon, ChartNoAxesCombinedIcon, Database, DatabaseIcon, GlassesIcon, GraduationCapIcon, Settings2Icon, SettingsIcon, ShareIcon, TerminalIcon } from "lucide-react";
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
import { SettingsAdvanced, UISettings } from "@/types";
import { getSettings, saveSettings } from "@/app/(chat)/actions";
import { toast } from "sonner";
import useHotkeys from "@/hooks/use-hotkeys";
import { Hotkeys } from "@/lib/config/hotkeys-config";
import { LoaderIcon } from "../icons";
import { isEmpty } from "lodash";
import { useMemo } from "react";
import { parseSettings } from "@/lib/utils";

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

    const toggleCodeMode = async () => {

        const advanced = settings?.advanced || {}
        const newState = !advanced.specialModes?.isCoder

        const newAdvanced = {
            ...advanced,
            specialModes: {
                ...advanced.specialModes,
                isCoder: newState
            }
        };

        const saveSettingsPromise = saveSettings({ advanced: newAdvanced })

        toast.promise(saveSettingsPromise, {
            loading: `${!!newState ? 'Activating' : 'Deactivating'} coder mode...`,
            success: () => {
                const newSettings = settings && { ...settings, ...{ advanced: newAdvanced } } || { advanced: newAdvanced } as UISettings

                mutate(newSettings, { optimisticData: newSettings, revalidate: true });

                return `Coder mode ${!!newState ? 'turned on' : 'turned off'}`;
            },
            error: 'Failed to toggle code mode.',
        });
    }

    const toggleEditorMode = async () => {

        const advanced = settings?.advanced || {}
        const newState = !advanced.specialModes?.isEditor

        const newAdvanced = {
            ...advanced,
            specialModes: {
                ...advanced.specialModes,
                isEditor: newState
            }
        };

        const saveSettingsPromise = saveSettings({ advanced: newAdvanced })

        toast.promise(saveSettingsPromise, {
            loading: `${!!newState ? 'Activating' : 'Deactivating'} editor mode...`,
            success: () => {
                const newSettings = settings && { ...settings, ...{ advanced: newAdvanced } } || { advanced: newAdvanced } as UISettings

                mutate(newSettings, { optimisticData: newSettings, revalidate: true });

                return `Editor mode ${!!newState ? 'turned on' : 'turned off'}`;
            },
            error: 'Failed to toggle code mode.',
        });
    }

    const hotkeys = {
        [Hotkeys.CODER_MODE]: toggleCodeMode,
        [Hotkeys.EDITOR_MODE]: toggleEditorMode,
        [Hotkeys.TOGGLE_SETTINGS]: toggleDialog,
    };

    useHotkeys(hotkeys);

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
            <div className="absolute flex left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/3">
                <span className="animate-spin">
                    <LoaderIcon size={18} />
                </span>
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

    const parsedSettings = useMemo(() => parseSettings(settings || undefined), [settings]);

    const renderTooltipContent = () => (
        !isEmpty(parsedSettings) ? <div className='space-y-2'>
            {Object.entries(parsedSettings).map(([category, items]) => (
                !isEmpty(items) && <div key={category}>
                    <h2 className='font-bold text-xs'>{category}</h2>
                    {Object.entries(items).map(([key, value]) => (
                        <p key={key} className='text-xs'>
                            <span className='font-normal'>{key}:</span><span className='font-extralight'> {typeof value === 'boolean' ? (value ? 'Enabled' : 'Disabled') : value}</span>
                        </p>
                    ))}
                </div>
            ))}
        </div> : 'Settings'
    )

    return (
        <Dialog onOpenChange={toggleDialog} open={open}>
            <BetterTooltip content={renderTooltipContent()}>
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
            <DialogContent className="md:max-w-2xl w-full max-w-screen-md md:h-[500px] h-[750px] max-h-screen flex flex-col pr-0 pl-4">
                <DialogHeader className="w-fit relative font-bold text-lg ml-4">
                    <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                <Tabs defaultValue={sections[0].value} className="w-full h-full overflow-y-hidden flex md:flex-row flex-col md:gap-6 -my-8" >
                    <TabsList className="flex md:flex-col flex-row justify-start md:justify-center overflow-x-scroll overflow-y-hidden md:overflow-visible h-fit gap-2 bg-background md:px-1 px-0 pr-3 md:pr-0 md:my-6 mt-6 pb-2">
                        {sections.map(({ value, name, icon, }) => (
                            <TabsTrigger key={value} className="md:w-full md:text-[0.95rem]/[1.50rem] px-4 py-2 rounded-md justify-start gap-2 data-[state=active]:bg-muted" value={value}>
                                {icon}
                                {name}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    {sections.map(({ value, content }) => (
                        <TabsContent key={value} value={value} className="w-full h-full relative overflow-y-scroll">
                            <div className='fixed md:absolute h-6 bg-gradient-to-b from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
                            <div className="h-full md:pr-7 pr-4 py-6 md:overflow-y-scroll">
                                {content}
                            </div>
                            <div className='fixed md:absolute h-8 bg-gradient-to-t bottom-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />

                        </TabsContent>
                    ))}
                </Tabs>

            </DialogContent>
        </Dialog>
    );
};