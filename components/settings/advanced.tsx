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

    const defaultValue = {
        temperature: 1,
        maxTokens: 8192,
        frequencyPenalty: 0,
        presencePenalty: 0
    }

    export const AdvancedSettings = ({
        advancedSettings,
        onSave
    }: {
        advancedSettings: SettingsAdvanced | null | undefined,
        onSave: (updatedSettings: Partial<UISettings>) => Promise<void>
    }) => {

        const [temperature, setTemperature] = useState<number>(advancedSettings?.parameters?.temperature || defaultValue.temperature)
        const [maxTokens, setMaxTokens] = useState<number>(advancedSettings?.parameters?.maxTokens || defaultValue.maxTokens)
        const [frequencyPenalty, setFrequencyPenalty] = useState<number>(advancedSettings?.parameters?.frequencyPenalty || defaultValue.frequencyPenalty)
        const [presencePenalty, setPresencePenalty] = useState<number>(advancedSettings?.parameters?.presencePenalty || defaultValue.presencePenalty)


        useUnmount(() => {

            const oldAdvanced = {
                parameters: {
                    temperature: advancedSettings?.parameters?.temperature || defaultValue.temperature,
                    maxTokens: advancedSettings?.parameters?.maxTokens || defaultValue.maxTokens,
                    frequencyPenalty: advancedSettings?.parameters?.frequencyPenalty || defaultValue.frequencyPenalty,
                    presencePenalty: advancedSettings?.parameters?.presencePenalty || defaultValue.presencePenalty,
                },
                specialModes: {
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
                }
            } as SettingsAdvanced

            console.log("oldAdvanced", oldAdvanced)
            console.log("newAdvanced", newAdvanced)

            // Never changed or has not changed since last
            if (isEqual(newAdvanced, oldAdvanced)) return

            onSave({ advanced: newAdvanced })
        })

        return (
            <div className="flex flex-col gap-6 w-full justify-center items-center text-left pb-8">
                <span className="space-y-2">
                    <p className="w-full text-lg">Parameters</p>
                    <p className="w-full text-muted-foreground text-pretty">Tweak and tune the models&apos; parameters to optimize responses</p>
                </span>
                <div className="inline-flex items-center justify-between w-full mt-2">
                    <div className="inline-flex items-center gap-2">
                        <p>Temperature</p>
                        <InfoIcon size={16} />
                    </div>
                    <div className="inline-flex items-center gap-2">
                        <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                            <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setTemperature(defaultValue.temperature)}>
                                <RotateCcw />
                            </Button>
                        </BetterTooltip>
                        <p className="font-mono w-10 text-right">{temperature.toFixed(2)}</p>
                    </div>
                </div>
                <Slider value={[temperature]} onValueChange={(value) => setTemperature(value[0])} max={2} step={0.01} />

                <div className="inline-flex items-center justify-between w-full mt-2">
                    <div className="inline-flex items-center gap-2">
                        <p>Max tokens</p>
                        <InfoIcon size={16} />
                    </div>
                    <div className="inline-flex items-center gap-2">
                        <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                            <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setMaxTokens(defaultValue.maxTokens)}>
                                <RotateCcw />
                            </Button>
                        </BetterTooltip>
                        <p className="font-mono w-10 text-right">{maxTokens}</p>
                    </div>
                </div>
                <Slider value={[maxTokens]} onValueChange={(value) => setMaxTokens(value[0])} max={8192} step={1} />

                <div className="inline-flex items-center justify-between w-full mt-2">
                    <div className="inline-flex items-center gap-2">
                        <p>Frequency penalty</p>
                        <InfoIcon size={16} />
                    </div>
                    <div className="inline-flex items-center gap-2">
                        <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                            <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setFrequencyPenalty(defaultValue.frequencyPenalty)}>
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
                        <InfoIcon size={16} />
                    </div>
                    <div className="inline-flex items-center gap-2">
                        <BetterTooltip side="top" content="Reset to default" sideOffset={4}>
                            <Button variant={'ghost'} size={'icon'} className="size-6" onClick={() => setPresencePenalty(defaultValue.presencePenalty)}>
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
            </div>
        );
    };