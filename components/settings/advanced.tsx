"use client";
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import { SettingsAdvanced, UISettings } from "@/types";
import { isEqual } from "lodash";
import { Info, InfoIcon, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useUnmount } from "usehooks-ts";
import { Slider } from "../ui/slider";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";
import { BetterTooltip } from "../ui/tooltip";
import { Separator } from "../ui/separator";

export const defaultParameterValues = {
    temperature: 1,
    maxTokens: 8192,
    frequencyPenalty: 0,
    presencePenalty: 0
}

const parameterInfos = {
    temperature: "Controls the creativity of the AI's responses. \n Higher values result in more creative but potentially less predictable output, while lower values stick to more common responses.",
    maxTokens: "Sets the maximum length of the AI's response, measured in tokens (pieces of words). Higher values mean longer responses.",
    frequencyPenalty: "Discourages the AI from repeating words or phrases within the same response. Higher values promote more varied language.",
    presencePenalty: "Influences the AI's tendency to introduce new topics. Higher values encourage more deviation from the current topic."
};

export const AdvancedSettings = ({
    advancedSettings,
    onSave
}: {
    advancedSettings: SettingsAdvanced | null | undefined,
    onSave: (updatedSettings: Partial<UISettings>) => Promise<void>
}) => {

    const [temperature, setTemperature] = useState<number>(advancedSettings?.parameters?.temperature || defaultParameterValues.temperature)
    const [maxTokens, setMaxTokens] = useState<number>(advancedSettings?.parameters?.maxTokens || defaultParameterValues.maxTokens)
    const [frequencyPenalty, setFrequencyPenalty] = useState<number>(advancedSettings?.parameters?.frequencyPenalty || defaultParameterValues.frequencyPenalty)
    const [presencePenalty, setPresencePenalty] = useState<number>(advancedSettings?.parameters?.presencePenalty || defaultParameterValues.presencePenalty)


    // Also sets temperature to 0
    const [isCoding, setCoding] = useState<boolean>(!!advancedSettings?.specialModes?.isCoding)

    useUnmount(() => {

        const oldAdvanced = {
            parameters: {
                temperature: isCoding ? 0 : advancedSettings?.parameters?.temperature || defaultParameterValues.temperature,
                maxTokens: advancedSettings?.parameters?.maxTokens || defaultParameterValues.maxTokens,
                frequencyPenalty: advancedSettings?.parameters?.frequencyPenalty || defaultParameterValues.frequencyPenalty,
                presencePenalty: advancedSettings?.parameters?.presencePenalty || defaultParameterValues.presencePenalty,
            },
            specialModes: {
                isCoding: !!advancedSettings?.specialModes?.isCoding
            }
        } as SettingsAdvanced

        const newAdvanced = {
            parameters: {
                temperature,
                maxTokens,
                frequencyPenalty,
                presencePenalty,
            },
            specialModes: {
                isCoding
            }
        } as SettingsAdvanced

        console.log("oldAdvanced", oldAdvanced)
        console.log("newAdvanced", newAdvanced)

        // Never changed or has not changed since last
        if (isEqual(newAdvanced, oldAdvanced)) return

        onSave({ advanced: newAdvanced })
    })

    return (
        <div className="flex flex-col gap-6 w-full justify-center items-center text-left pb-8 px-1">
            <span className="space-y-2">
                <p className="w-full text-lg">Parameters</p>
                <p className="w-full text-muted-foreground text-pretty">Tweak and tune the models&apos; parameters to optimize responses</p>
            </span>
            <div className="inline-flex items-center justify-between w-full mt-2">
                <div className="inline-flex items-center gap-2">
                    <p>Temperature</p>
                    <BetterTooltip side="top" content={parameterInfos.temperature} sideOffset={4} className="max-w-md">
                        <InfoIcon size={16} className="cursor-help md:block hidden" />
                    </BetterTooltip>
                </div>
                <div className="inline-flex items-center gap-2">
                    <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                        <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setTemperature(defaultParameterValues.temperature)}>
                            <RotateCcw />
                        </Button>
                    </BetterTooltip>
                    <p className="font-mono w-10 text-right">{temperature.toFixed(2)}</p>
                </div>
            </div>
            <Slider disabled={isCoding} value={[temperature]} onValueChange={(value) => setTemperature(value[0])} max={2} step={0.01}/>

            <div className="inline-flex items-center justify-between w-full mt-2">
                <div className="inline-flex items-center gap-2">
                    <p>Max tokens</p>
                    <BetterTooltip side="top" content={parameterInfos.maxTokens} sideOffset={4} className="max-w-md">
                        <InfoIcon size={16} className="cursor-help md:block hidden" />
                    </BetterTooltip>
                </div>
                <div className="inline-flex items-center gap-2">
                    <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                        <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setMaxTokens(defaultParameterValues.maxTokens)}>
                            <RotateCcw />
                        </Button>
                    </BetterTooltip>
                    <p className="font-mono w-10 text-right">{maxTokens == defaultParameterValues.maxTokens ? 'Max' : maxTokens}</p>
                </div>
            </div>
            <Slider value={[maxTokens]} onValueChange={(value) => setMaxTokens(value[0])} max={defaultParameterValues.maxTokens} step={1} />

            <div className="inline-flex items-center justify-between w-full mt-2">
                <div className="inline-flex items-center gap-2">
                    <p>Frequency penalty</p>
                    <BetterTooltip side="top" content={parameterInfos.frequencyPenalty} sideOffset={4} className="max-w-md md:block hidden">
                        <InfoIcon size={16} className="cursor-help md:block hidden" />
                    </BetterTooltip>
                </div>
                <div className="inline-flex items-center gap-2">
                    <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                        <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setFrequencyPenalty(defaultParameterValues.frequencyPenalty)}>
                            <RotateCcw />
                        </Button>
                    </BetterTooltip>
                    <p className="font-mono w-10 text-right">{frequencyPenalty.toFixed(2)}</p>
                </div>
            </div>
            <Slider value={[frequencyPenalty]} onValueChange={(value) => setFrequencyPenalty(value[0])} max={2} step={0.01} />

            <div className="inline-flex items-center justify-between w-full mt-2">
                <div className="inline-flex items-center gap-2">
                    <p>Presence penalty</p>
                    <BetterTooltip side="top" content={parameterInfos.presencePenalty} sideOffset={4} className="max-w-md">
                        <InfoIcon size={16} className="cursor-help md:block hidden" />
                    </BetterTooltip>
                </div>
                <div className="inline-flex items-center gap-2">
                    <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                        <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setPresencePenalty(defaultParameterValues.presencePenalty)}>
                            <RotateCcw />
                        </Button>
                    </BetterTooltip>
                    <p className="font-mono w-10 text-right">{presencePenalty.toFixed(2)}</p>
                </div>
            </div>
            <Slider value={[presencePenalty]} onValueChange={(value) => setPresencePenalty(value[0])} max={2} step={0.01} />

            <span className="space-y-2 w-full mt-4">
                <p className="w-full text-lg">Special features</p>
                <p className="w-full text-muted-foreground text-pretty">Enjoy these unique modes</p>
            </span>
            <div className="flex flex-row justify-between w-full items-center">
                <span className="flex flex-col gap-2">
                    <p className="w-full text-md">Coding</p>
                    <p className="w-full text-muted-foreground text-pretty text-sm">Only return relevant code, low temperature</p>
                </span>
                <Switch checked={isCoding} onCheckedChange={setCoding} />
            </div>
            <Separator/>
        </div>
    );
};