"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Database, DatabaseIcon, GraduationCapIcon, LoaderIcon, Settings2Icon, SettingsIcon, ShareIcon, TerminalIcon } from "lucide-react";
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

export const Settings = () => {

    const { open, toggleDialog } = useDialog('settings')

    const sections = [
        {
            value: "general",
            name: "General",
            icon: <Settings2Icon size={16} />,
            content: <GeneralSettings/>
        },
        {
            value: "data-controls",
            name: "Data",
            icon: <DatabaseIcon size={16} />,
            content: <DataSettings/>
        },
        {
            value: "instructions",
            name: "Instructions",
            icon: <TerminalIcon size={16} />,
            content: <InstructionsSettings/>
        },
        {
            value: "academia",
            name: "Academia",
            icon: <GraduationCapIcon size={16} />,
            content: <AcademiaSettings/>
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
            <DialogContent className="md:max-w-2xl w-full max-w-screen-md h-[500px] flex flex-col">
                <DialogHeader className="w-fit relative font-bold text-lg">
                    <DialogTitle>Settings</DialogTitle>
                    {false &&
                        <span className="animate-spin absolute -right-7 -top-1.5">
                            <LoaderIcon size={18} />
                        </span>}
                </DialogHeader>
                <Tabs defaultValue={sections[0].value} className="w-full h-full flex flex-row gap-8" orientation="vertical">
                    <TabsList className="flex flex-col h-fit gap-2 bg-background px-0">
                        {sections.map(({ value, name, icon, }) => (
                            <TabsTrigger key={value} className="w-full text-md px-4 py-2 rounded-md justify-start gap-2 data-[state=active]:bg-muted" value={value}>
                                {icon}
                                {name}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    {sections.map(({ value, content }) => (
                        <TabsContent key={value} value={value} className="w-full">
                            {content}
                        </TabsContent>
                    ))}
                </Tabs>

            </DialogContent>
        </Dialog>
    );
};