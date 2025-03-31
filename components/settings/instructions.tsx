"use client";
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react";
import { Switch } from "../ui/switch";
import { BetterTooltip } from "../ui/tooltip";
import { cn } from "@/lib/utils";
import { SettingsInstructions, SettingsVoiceInputLanguages, UISettings } from "@/types";
import { useUnmount } from "usehooks-ts";
import { isEqual } from "lodash";
import { Separator } from "../ui/separator";
import Flag from 'react-world-flags'; // <-- Import the Flag component

export const DEFAULT_LANGUAGE = 'en-US'

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export const InstructionsSettings = ({
    instructionsSettings,
    onSave
}: {
    instructionsSettings: SettingsInstructions | null | undefined,
    onSave: (updatedSettings: Partial<UISettings>) => Promise<void>
}) => {

    const [backgroundPrompt, setBackgroundPrompt] = useState<string | undefined>(instructionsSettings?.background?.prompt)
    const [basePrompt, setBasePrompt] = useState<string | undefined>(instructionsSettings?.base?.prompt)
    const [voiceInputLanguage, setVoiceInputLanguage] = useState<string | undefined>(instructionsSettings?.voiceInput?.language || DEFAULT_LANGUAGE)

    const [isBackgroundOn, setBackgroundOn] = useState(instructionsSettings?.background?.active || false)
    const [isBaseOn, setBaseOn] = useState(instructionsSettings?.base?.active || false)

    const [isBackgroundInputActive, setBackgroundInputActive] = useState(false)
    const [isBaseInputActive, setBaseInputActive] = useState(false)

    useUnmount(() => {

        const oldInstructions = {
            background: {
                active: instructionsSettings?.background?.active,
                prompt: instructionsSettings?.background?.prompt
            },
            base: {
                active: instructionsSettings?.base?.active,
                prompt: instructionsSettings?.base?.prompt
            },
            voiceInput: {
                language: instructionsSettings?.voiceInput?.language
            }
        } as SettingsInstructions

        const newInstructions = {
            background: {
                active: isBackgroundOn || undefined,
                prompt: backgroundPrompt || undefined
            },
            base: {
                active: isBaseOn || undefined,
                prompt: basePrompt || undefined
            },
            voiceInput: {
                language: instructionsSettings?.voiceInput?.language === undefined && voiceInputLanguage === DEFAULT_LANGUAGE ? undefined : voiceInputLanguage || undefined
            }
        } as SettingsInstructions

        // Never changed or has not changed since last
        if (isEqual(newInstructions, oldInstructions)) return

        onSave({ instructions: newInstructions })
    })

    const renderBackgroundTooltip = () => (
        <div className="m-3">
            <p className="font-semibold mb-2">Thought starters</p>
            <ul className="list-disc px-3 space-y-1 *:!text-md">
                <li>Where are you based?</li>
                <li>What do you do for work?</li>
                <li>What are your hobbies and interests?</li>
                <li>What subjects can you talk about for hours?</li>
                <li>What are some goals you have?</li>
            </ul>
        </div>
    )

    const renderBaseTooltip = () => (
        <div className="m-3">
            <p className="font-semibold mb-2">Thought starters</p>
            <ul className="list-disc px-3 space-y-1 *:!text-md">
                <li>How formal or casual should the chat be?</li>
                <li>How long or short should responses generally be?</li>
                <li>How do you want to be addressed?</li>
                <li>What subjects can you talk about for hours?</li>
                <li>Should the chat have opinions on topics or remain neutral?</li>
            </ul>
        </div>
    )

    const getLangCode = (language: string) => {
        let code = language.split('-')[1]

        if(!code) {
            code = language
        }

        return code
    }

    return (
        <div className="space-y-4 overflow-y-auto px-1">
            <div className="flex flex-row gap-0 w-full justify-between items-center mt-1">
                <p className="w-fit text-left text-lg">Voice input language</p>
                <div className="flex flex-row items-center gap-3">
                    <Select
                        value={voiceInputLanguage}
                        onValueChange={(value) => (setVoiceInputLanguage(value))}
                    >
                        <SelectTrigger className="w-[150px] relative">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Language</SelectLabel>
                                {Object.entries(SettingsVoiceInputLanguages).map(([country, language]) => (
                                    <SelectItem key={language} value={language}>
                                        <div className="flex items-center gap-2">
                                            <Flag code={getLangCode(language)} height="25" width="20" /> 
                                            <span>{country.substring(0, 1) + country.substring(1).toLowerCase()}</span> 
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>

                </div>
            </div>
            <Separator />
            <div className="flex flex-col gap-6 w-full justify-center items-center text-left">
                <span className="space-y-2">
                    <p className="w-full text-lg">Custom prompts</p>
                    <p className="w-full text-muted-foreground text-pretty">Personalize the chat to provide responses that fit your preferences</p>
                </span>
                <div className="grid w-full gap-2">
                    <div className="flex flex-row items-center justify-between gap-5">
                        <p className={cn("text-sm", !isBackgroundOn && 'text-muted-foreground')}>
                            What would you like the chat to know about you to provide better responses?
                        </p>
                        <Switch
                            checked={!!(backgroundPrompt && isBackgroundOn)}
                            disabled={!backgroundPrompt}
                            onCheckedChange={setBackgroundOn} />
                    </div>
                    <BetterTooltip
                        open={isBackgroundInputActive}
                        content={renderBackgroundTooltip()}
                        side='right'
                        className='text-sm max-w-64'>
                        <Textarea
                            value={backgroundPrompt}
                            rows={4}
                            onChange={(e) => { setBackgroundPrompt(e.target.value); setBackgroundOn(!!e.target.value) }} // Auto switch on when text is written
                            onMouseOver={() => setBackgroundInputActive(true)}
                            onMouseLeave={() => setBackgroundInputActive(false)}
                            onBlur={() => setBackgroundInputActive(false)}
                            onFocus={() => setBackgroundInputActive(true)}
                            id="background"
                            className="resize-none p-4 focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0 focus-visible:border-foreground/75" />
                    </BetterTooltip>
                </div>
                <div className="grid w-full gap-2">
                    <div className="flex flex-row items-center justify-between gap-5">
                        <p className={cn("text-sm", !isBaseOn && 'text-muted-foreground')}>
                            How would you like the chat to respond?
                        </p>
                        <Switch
                            checked={!!(basePrompt && isBaseOn)}
                            disabled={!basePrompt}
                            onCheckedChange={setBaseOn} />
                    </div>
                    <BetterTooltip
                        open={isBaseInputActive}
                        content={renderBaseTooltip()}
                        side='left'
                        className='text-sm max-w-64'>
                        <Textarea
                            value={basePrompt}
                            rows={4}
                            onChange={(e) => { setBasePrompt(e.target.value); setBaseOn(!!e.target.value) }}
                            onMouseOver={() => setBaseInputActive(true)}
                            onMouseLeave={() => setBaseInputActive(false)}
                            onBlur={() => setBaseInputActive(false)}
                            onFocus={() => setBaseInputActive(true)}
                            id="base"
                            className="resize-none p-4 focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0 focus-visible:border-foreground/75" />
                    </BetterTooltip>
                </div>
            </div>
        </div>
    );
};