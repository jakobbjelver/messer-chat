"use client";
import { CheckIcon, CircleGaugeIcon, FlaskConical, FlaskConicalIcon, ScalingIcon, SparklesIcon, XIcon, ZapIcon } from "lucide-react";
import { Model, models as originalModels, ModelStats } from "@/lib/ai/models";
import { Badge } from "./ui/badge";
import { ProviderLogo } from "./icons";
import { cn } from "@/lib/utils";
import React, { MutableRefObject, useEffect, useMemo, useRef } from "react";
import { quantile } from 'd3-array';
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"

export const ModelHoverCard = ({ children, model, contentRef }: { children: React.ReactNode, model: Model, contentRef: MutableRefObject<null> }) => {


    const badgeStats = useMemo(() => ['throughput', 'latency', 'context_window_tokens'], [])

    const thresholds = useMemo(() => {

        const models = [...new Set(originalModels)];

        const thresholds: { [key: string]: number[] } = {};

        badgeStats.forEach(key => {
            const stats = models
                .map(model => model.stats)
                .filter(stats => stats && typeof stats[key as keyof ModelStats] === 'number' && badgeStats.includes(key))
                .map(stats => stats[key as keyof ModelStats] as number);


            // Define the number of quantiles
            const numQuantiles = 5; // You can adjust the number of quantiles as needed
            const step = 1 / numQuantiles;

            const thresholdValues = Array.from({ length: numQuantiles - 1 }, (_, i) => {
                return quantile(stats.sort((a, b) => a - b), (i + 1) * step);
            })
                .filter(value => value !== undefined);
            thresholds[key] = thresholdValues
        })

        if (Object.keys(thresholds).length === 0) {
            return null;
        }

        return thresholds;
    }, [badgeStats]);

    const getRelativeDescription = (value: number | null, key: string): string => {
        if (value === null) {
            return "-";
        }

        if (!thresholds || !thresholds[key]) {
            return "Not Available"
        }

        if (key === 'throughput') {
            if (value < thresholds[key][0]) return "Very slow speed";
            if (value < thresholds[key][1]) return "Slow speed";
            if (value < thresholds[key][2]) return "Moderate speed";
            if (value < thresholds[key][3]) return "Fast speed";
            return "Extremely fast speed";
        }
        if (key === 'latency') {
            if (value < thresholds[key][0]) return "Very low latency";
            if (value < thresholds[key][1]) return "Low latency";
            if (value < thresholds[key][2]) return "Moderate latency";
            if (value < thresholds[key][3]) return "High latency";
            return "Very high latency";
        }
        if (key === 'context_window_tokens') {
            if (value < thresholds[key][0]) return "Very small context";
            if (value < thresholds[key][1]) return "Small context";
            if (value < thresholds[key][2]) return "Moderate context";
            if (value < thresholds[key][3]) return "Large context";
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
        <HoverCard openDelay={0} closeDelay={0}>
            <HoverCardTrigger asChild>
                {children}
            </HoverCardTrigger>
            <HoverCardContent className="max-w-md w-full" side="right" collisionBoundary={contentRef.current} sideOffset={10}>
                <span className="inline-flex items-center gap-3 max-w-full">
                    <ProviderLogo provider={model.provider} />
                    <p className="font-semibold text-base/tight whitespace-nowrap">{model.label}</p>
                    <p className="font-mono text-muted-foreground text-xs font-light truncate">{model.apiIdentifier}</p>
                </span>
                <span className='text-xs flex flex-row items-center mt-1 justify-between'>
                    <span className="flex gap-3">
                    <span className={cn('flex flex-row items-center gap-1', !model.isAvailable && 'text-muted-foreground/75')}>
                        {model.isAvailable ? <CheckIcon size={12} /> : <XIcon size={12} />}
                        <p>{model.isAvailable ? 'Available' : 'Unavailable'}</p>
                    </span>
                    {model.stats.isExperimental && <span className='flex flex-row items-center gap-1'>
                        <FlaskConicalIcon size={10}/>
                        <p>Experimental</p>
                    </span>}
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
                <p className="text-muted-foreground text-sm mt-2">{model.stats.longDescription}</p>

                <span className="flex flex-wrap items-center mt-3 gap-1">
                    {Object.entries(model.stats)
                        .filter(([key, value]) => typeof key === 'string' && badgeStats.includes(key) && value)
                        .map(([key, value]) => {
                            return (
                                <Badge variant={'outline'} className="gap-2 py-1.5 px-2.5" key={key}>
                                    {key === 'throughput' ?
                                        <CircleGaugeIcon size={15} />
                                        : key === 'latency' ?
                                            <ZapIcon size={15} />
                                            : <ScalingIcon size={15} />}
                                    {getRelativeDescription(value, key)}
                                </Badge>
                            )
                        })}
                </span>

                <span className="grid grid-cols-4 my-6">
                    {Object.entries(model.stats.benchmarks)
                        .filter(([key, value]) => value && value[0])
                        .map(([key, value]) => (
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
                        ))
                    }
                </span>

                <span className='flex flex-wrap gap-1.5 text-foreground/90 text-xs mt-2'>
                    {Object.entries(model.capabilities)
                        .filter(([key, value]) => typeof value === 'boolean' && value)
                        .map(([key, value], index, arr) => (
                            <React.Fragment key={index}>
                                {value && typeof value === 'boolean' && <span className='flex flex-row items-center gap-0.5'>
                                    {key.replace(/([A-Z])/g, ' $1')
                                        .replace(/^./, str => str.toUpperCase())}
                                </span>}
                                {arr[index + 1] && arr[index + 1][1] && '•'}
                            </React.Fragment>
                        ))}

                    {model.capabilities.other && model.capabilities.other.map((item, index, arr) => (
                        <React.Fragment key={index}>
                            {Object.entries(model.capabilities).filter(([key, value]) => typeof value === 'boolean' && value).length > 0 && '•'}
                            <span className='flex flex-row items-center gap-0.5'>{item}</span>
                        </React.Fragment>
                    ))}
                </span>
            </HoverCardContent>
        </HoverCard>
    )
}
