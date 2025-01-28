"use client";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { SharedChatsSettings } from "../share/settings";
import { CheckIcon, CircleGaugeIcon, ScalingIcon, TerminalIcon, Trash, XIcon, ZapIcon } from "lucide-react";
import { Model, models, ModelStats } from "@/lib/ai/models";
import { Badge } from "../ui/badge";
import { ProviderLogo } from "../icons";
import { cn } from "@/lib/utils";
import React, { useMemo } from "react";
import { quantile } from 'd3-array';

export const ModelsSettings = () => {

    const badgeStats = ['throughput', 'latency', 'context_window_tokens']

    const getRelativeDescription = (value: number | null, key: string): string => {


        if (value === null) {
            return "-";
        }

        const thresholds = useMemo(() => {
            const relevantStats = models
                .map(model => model.stats)
                .filter(stats => stats && typeof stats[key as keyof ModelStats] === 'number' && badgeStats.includes(key))
                .map(stats => stats[key as keyof ModelStats] as number);

            if (relevantStats.length === 0) {
                return null;
            }

            // Define the number of quantiles
            const numQuantiles = 5; // You can adjust the number of quantiles as needed
            const step = 1 / numQuantiles;


            const thresholdValues = Array.from({ length: numQuantiles - 1 }, (_, i) => {
                return quantile(relevantStats.sort((a, b) => a - b), (i + 1) * step);
            })
                .filter(value => value !== undefined);


            return thresholdValues;
        }, [models, key]);

        console.log(`thresholds for ${key} : `, thresholds)

        if (!thresholds) {
            return "Not Available"
        }

        if (key === 'throughput') {
            if (value < thresholds[0]) return "Very slow speed";
            if (value < thresholds[1]) return "Slow speed";
            if (value < thresholds[2]) return "Moderate speed";
            if (value < thresholds[3]) return "Fast speed";
            return "Extremely fast speed";
        }
        if (key === 'latency') {
            if (value < thresholds[0]) return "Very low latency";
            if (value < thresholds[1]) return "Low latency";
            if (value < thresholds[2]) return "Moderate latency";
            if (value < thresholds[3]) return "High latency";
            return "Very high latency";
        }
        if (key === 'context_window_tokens') {
            if (value < thresholds[0]) return "Very small context";
            if (value < thresholds[1]) return "Small context";
            if (value < thresholds[2]) return "Moderate context";
            if (value < thresholds[3]) return "Large context";
            return "Very large context";
        }


        return "Unknown";
    };

    const getColorForValue = (value: number): string => {
        if (value < 50) {
            return cn("bg-red-600"); // Example color for values between 10 and 19
        } else if (value < 60) {
            return cn("bg-orange-600"); // Example color for values between 20 and 29
        } else if (value < 70) {
            return cn("bg-amber-600"); // Example color for values between 20 and 29
        } else if (value < 80) {
            return cn("bg-yellow-600"); // Example color for values between 20 and 29
        } else if (value < 90) {
            return cn("bg-lime-600"); // Example color for values between 20 and 29
        } else if (value < 100) {
            return cn("bg-green-600"); // Example color for values between 20 and 29
        } else {
            return cn("bg-gray-600"); // Example default color for other values
        }
    };

    return (
        <div className="space-y-4">
            <span className="space-y-2">
                <p className="w-full text-lg">Models</p>
                <p className="w-full text-muted-foreground text-pretty bg-">Learn more about the models&apos; strengths and weaknesses and choose which one fits your case the best.</p>
            </span>
            {models.map(model => {
                return (
                    <React.Fragment key={model.id}>
                        <Separator />
                        <div>
                            <span className="inline-flex items-center gap-3">
                                <ProviderLogo provider={model.provider} />
                                <p className="font-semibold text-base/tight">{model.label}</p>
                                <p className="font-mono text-muted-foreground text-xs font-light">{model.apiIdentifier}</p>
                            </span>
                            <span className='text-xs flex flex-row items-center mt-1 justify-between'>
                                <span className={cn('flex flex-row items-center gap-1', !model.isAvailable && 'text-muted-foreground/75')}>
                                    {model.isAvailable ? <CheckIcon size={12} /> : <XIcon size={12} />}
                                    <p>{model.isAvailable ? 'Available' : 'Unavailable'}</p>
                                </span>
                                <span className="text-xs inline-flex items-baseline">
                                    {model.stats.pricing !== 0 ?
                                        <>
                                            <p className="text-sm font-semibold">${model.stats.pricing}</p>
                                            /M tokens
                                        </> :
                                        <p className="text-sm font-semibold">Free</p>
                                    }
                                </span>
                            </span>
                            <p className="text-muted-foreground text-sm mt-1">{model.stats.longDescription}</p>

                            <span className="flex flex-wrap items-center mt-2 gap-1">
                                {Object.entries(model.stats).reverse().map(([key, value]) => {
                                    if (typeof key !== 'string' || !badgeStats.includes(key) || !value) return null

                                    return (
                                        <Badge variant={'outline'} className="gap-2" key={key}>
                                            {key === 'throughput' ?
                                                <CircleGaugeIcon size={12} />
                                                : key === 'latency' ?
                                                    <ZapIcon size={12} />
                                                    : <ScalingIcon size={12} />}
                                            {getRelativeDescription(value, key)}
                                        </Badge>
                                    )
                                })}
                            </span>

                            <span className="grid grid-cols-4 my-4">
                                {Object.entries(model.stats.benchmarks).map(([key, value]) => (
                                    value && value[0] && <span className="flex flex-col justify-center items-center" key={key}>
                                        <span className="inline-flex items-center relative">
                                            <span className={cn('absolute -left-4 size-3 rounded-full', getColorForValue(value[0]))} />
                                            <p className="text-2xl">{value[0]}</p>
                                        </span>
                                        <p className="text-xs">
                                            {key.replace(/([A-Z])/g, ' $1')
                                                .replace(/^./, str => str.toUpperCase())}
                                        </p>
                                    </span>
                                )
                                )}
                            </span>

                            <span className='flex flex-wrap gap-1.5 text-muted-foreground text-xs mt-2'>
                                {Object.entries(model.capabilities).map(([key, value], index) => (
                                    <React.Fragment key={index}>
                                        {value && typeof value === 'boolean' && <span className='flex flex-row items-center gap-0.5'>
                                            {/* Convert camelCase to Title Case */}
                                            {key.replace(/([A-Z])/g, ' $1')
                                                .replace(/^./, str => str.toUpperCase())}
                                        </span>}

                                        {/* Only show separator if: value is true, and next value is true */}
                                        {Object.entries(model.capabilities)[index + 2] && Object.entries(model.capabilities)[index + 1][1] && value && '•'}
                                    </React.Fragment>
                                ))}
                                {model.capabilities.other && model.capabilities.other.map((item, index, arr) => (
                                    <React.Fragment key={index}>
                                        {Object.entries(model.capabilities).length > 0 && '•'}
                                        <span className='flex flex-row items-center gap-0.5'>{item}</span>
                                        {index !== arr.length - 1 && '•'}
                                    </React.Fragment>
                                ))}
                            </span>
                        </div>
                    </React.Fragment>
                )
            })}
        </div>
    );
};