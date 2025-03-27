"use client";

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
import { cn, defaultParameterValues } from "@/lib/utils";

const parameterInfos = {
    temperature: <p className="text-sm">Controls the <strong>creativity</strong> of the AI&apos;s responses. Higher values result in more creative but potentially less predictable output, while lower values stick to more common responses.</p>,
    maxTokens: <p className="text-sm">Sets the <strong>maximum length</strong> of the AI&apos;s response, measured in tokens (pieces of words). Higher values mean longer responses.</p>,
    frequencyPenalty: <p className="text-sm">Discourages the AI from <strong>repeating words or phrases</strong> within the same response. Higher values promote more varied language.</p>,
    presencePenalty: <p className="text-sm">Influences the AI&apos;s <strong>tendency to introduce new topics</strong>. Higher values encourage more deviation from the current topic.</p>,
    retrievalSensitivity: <p className="text-sm">Retrieve more information from knowledge bases with broader <strong>relevance</strong> by increasing the parameter, or focus on the most relevant and precise data by decreasing it. Adjust this setting to balance comprehensive results with targeted accuracy based on your needs. <br></br><br></br> <strong>Note:</strong> This only affects knowledge bases.</p>
};

const specialModeInfos = {
    coder: <p className="text-sm">Focuses on providing concise, well-commented code solutions directly, without unnecessary explanations. It assumes context from your requests, prioritizes clarity and efficiency, and includes error handling considerations to ensure the code is easily testable and usable. <br></br><br></br> <strong>Important:</strong> Forces temperature to 0.</p>,
    editor: <p className="text-sm">Refines your text for clarity, grammar, and flow, while maintaining your unique writing style. It provides brief, constructive feedback on the changes made and presents the edited text in a highlighted quote block for easy access. <br></br><br></br> <strong>Tip:</strong> Use in combination with the penalty parameters.</p>,
    focus: <p className="text-sm">
        Delivers the absolute essentials. Answers are concise, focusing only on the crucial information and reasoning needed to directly address your request. No fluff, filler, or extra explanations.
        <br></br><br></br>
        <strong>Best for:</strong>  When you need the core facts, fast.
    </p>,
    incognito: <p className="text-sm">Disables saving your chat history. <br></br><br></br> <strong>Note:</strong> Your messages will still transit over the internet.</p>,
    natural: <p className="text-sm">The AI will respond in a more human-like manner, with a focus on natural language and conversational flow. <br></br><br></br> <strong>Tip:</strong> Good for anti-detection.</p>
}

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
    const [retrievalSensitivity, setRetrievalSensitivity] = useState<number>(advancedSettings?.parameters?.retrievalSensitivity || defaultParameterValues.retrievalSensitivity)


    // Also sets temperature to 0
    const [isCoder, setCoder] = useState<boolean>(!!advancedSettings?.specialModes?.isCoder)
    const [isEditor, setEditor] = useState<boolean>(!!advancedSettings?.specialModes?.isEditor)
    const [isFocus, setFocus] = useState<boolean>(!!advancedSettings?.specialModes?.isFocus)
    const [isIncognito, setIncognito] = useState<boolean>(!!advancedSettings?.specialModes?.isIncognito)
    const [isNatural, setNatural] = useState<boolean>(!!advancedSettings?.specialModes?.isNatural)

    useUnmount(() => {

        const oldAdvanced: SettingsAdvanced = {
            parameters: {
                temperature: advancedSettings?.parameters?.temperature || defaultParameterValues.temperature,
                maxTokens: advancedSettings?.parameters?.maxTokens || defaultParameterValues.maxTokens,
                frequencyPenalty: advancedSettings?.parameters?.frequencyPenalty || defaultParameterValues.frequencyPenalty,
                presencePenalty: advancedSettings?.parameters?.presencePenalty || defaultParameterValues.presencePenalty,
                retrievalSensitivity: advancedSettings?.parameters?.retrievalSensitivity || defaultParameterValues.retrievalSensitivity,
            },
            specialModes: {
                isCoder: !!advancedSettings?.specialModes?.isCoder,
                isEditor: !!advancedSettings?.specialModes?.isEditor,
                isFocus: !!advancedSettings?.specialModes?.isFocus,
                isIncognito: !!advancedSettings?.specialModes?.isIncognito,
                isNatural: !!advancedSettings?.specialModes?.isNatural
            }
        }

        const newAdvanced: SettingsAdvanced = {
            parameters: {
                temperature,
                maxTokens,
                frequencyPenalty,
                presencePenalty,
                retrievalSensitivity
            },
            specialModes: {
                isCoder,
                isEditor,
                isFocus,
                isIncognito,
                isNatural
            }
        }

        // Never changed or has not changed since last
        if (isEqual(newAdvanced, oldAdvanced)) return

        onSave({ advanced: newAdvanced })
    })

    const getSensitivityLabel = (value: number) => {
        if (value === 1) return 'Lowest';
        if (value <= 3) return 'Low';
        if (value <= 4) return 'Lower';
        if (value <= 6) return 'Medium';
        if (value <= 7) return 'Higher';
        if (value <= 9) return 'High';
        return 'Highest';
    };

    return (
        <div className="flex flex-col gap-6 w-full justify-center items-center text-left pb-8 px-1">
            <span className="space-y-2">
                <p className="w-full text-lg">Parameters</p>
                <p className="w-full text-muted-foreground text-pretty">Tweak and tune the models&apos; parameters to optimize responses</p>
            </span>
            <div className="inline-flex items-center justify-between w-full mt-2">
                <div className="inline-flex items-center gap-2">
                    <p className={cn(isCoder && 'opacity-50')}>Temperature</p>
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
            <Slider disabled={isCoder} value={[temperature]} onValueChange={(value) => setTemperature(value[0])} max={2} step={0.01} />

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
                    <p>Retrieval sensitivity</p>
                    <BetterTooltip side="top" content={parameterInfos.retrievalSensitivity} sideOffset={4} className="max-w-md">
                        <InfoIcon size={16} className="cursor-help md:block hidden" />
                    </BetterTooltip>
                </div>
                <div className="inline-flex items-center gap-2">
                    <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                        <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setRetrievalSensitivity(defaultParameterValues.retrievalSensitivity)}>
                            <RotateCcw />
                        </Button>
                    </BetterTooltip>
                    <p className="font-mono w-16 text-right">
                        {getSensitivityLabel(retrievalSensitivity)}
                    </p>
                </div>
            </div>
            <Slider value={[retrievalSensitivity]} onValueChange={(value) => setRetrievalSensitivity(value[0])} max={10} min={1} step={1} />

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
                    <div className="inline-flex items-center gap-2">
                        <p>Coder</p>
                        <BetterTooltip side="top" content={specialModeInfos.coder} sideOffset={4} className="max-w-md">
                            <InfoIcon size={16} className="cursor-help md:block hidden" />
                        </BetterTooltip>
                    </div>
                    <p className="w-full text-muted-foreground text-pretty text-sm">Focuses on providing code solutions</p>
                </span>
                <Switch checked={isCoder} onCheckedChange={setCoder} />
            </div>
            <div className="flex flex-row justify-between w-full items-center">
                <span className="flex flex-col gap-2">
                    <div className="inline-flex items-center gap-2">
                        <p>Editor</p>
                        <BetterTooltip side="top" content={specialModeInfos.editor} sideOffset={4} className="max-w-md">
                            <InfoIcon size={16} className="cursor-help md:block hidden" />
                        </BetterTooltip>
                    </div>
                    <p className="w-full text-muted-foreground text-pretty text-sm">Highlight relevant and edited text</p>
                </span>
                <Switch checked={isEditor} onCheckedChange={setEditor} />
            </div>
            <div className="flex flex-row justify-between w-full items-center">
                <span className="flex flex-col gap-2">
                    <div className="inline-flex items-center gap-2">
                        <p>Focus</p>
                        <BetterTooltip side="top" content={specialModeInfos.focus} sideOffset={4} className="max-w-md">
                            <InfoIcon size={16} className="cursor-help md:block hidden" />
                        </BetterTooltip>
                    </div>
                    <p className="w-full text-muted-foreground text-pretty text-sm">Delivers the absolute concice essentials</p>
                </span>
                <Switch checked={isFocus} onCheckedChange={setFocus} />
            </div>
            <div className="flex flex-row justify-between w-full items-center">
                <span className="flex flex-col gap-2">
                    <div className="inline-flex items-center gap-2">
                        <p>Incognito</p>
                        <BetterTooltip side="top" content={specialModeInfos.incognito} sideOffset={4} className="max-w-md">
                            <InfoIcon size={16} className="cursor-help md:block hidden" />
                        </BetterTooltip>
                    </div>
                    <p className="w-full text-muted-foreground text-pretty text-sm">Conversate privately with the chat</p>
                </span>
                <Switch checked={isIncognito} onCheckedChange={setIncognito} />
            </div>
            <div className="flex flex-row justify-between w-full items-center">
                <span className="flex flex-col gap-2">
                    <div className="inline-flex items-center gap-2">
                        <p>Natural</p>
                        <BetterTooltip side="top" content={specialModeInfos.natural} sideOffset={4} className="max-w-md">
                            <InfoIcon size={16} className="cursor-help md:block hidden" />
                        </BetterTooltip>
                    </div>
                    <p className="w-full text-muted-foreground text-pretty text-sm">Responds as a human would</p>
                </span>
                <Switch checked={isNatural} onCheckedChange={setNatural} />
            </div>
            <Separator />
        </div>
    );
};