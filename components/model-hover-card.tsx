"use client";
import { AwardIcon, CheckIcon, CircleGaugeIcon, FlaskConical, FlaskConicalIcon, InfoIcon, ScalingIcon, Settings2Icon, SparklesIcon, XIcon, ZapIcon } from "lucide-react";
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
import { useWindowSize } from "usehooks-ts";
import { isNumber } from "lodash";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export const ModelHoverCard = ({ children, model, contentRef }: { children: React.ReactNode, model: Model, contentRef: MutableRefObject<null> }) => {

    const badgeStats = useMemo(() => ['throughput', 'latency', 'context_window_tokens'], [])
    const benchmarkStats = useMemo(() => ['reason', 'code', 'science', 'language', 'instruction'], [])

    const thresholds = useMemo(() => {

        const models = [...new Set(originalModels)];

        const thresholds: { [key: string]: number[] } = {};

        // Collect both badge stats and benchmark keys
        const allKeys = [...badgeStats, ...Object.keys(models[0]?.stats?.benchmarks.livebench || {})];

        allKeys.forEach(key => {
            let stats: number[] = [];

            if (badgeStats.includes(key)) {
                stats = models
                    .map(model => model.stats)
                    .filter(stats => stats && typeof stats[key as keyof ModelStats] === 'number' && badgeStats.includes(key))
                    .map(stats => stats[key as keyof ModelStats] as number);
            } else {
                // It's a benchmark key
                stats = models
                    .map(model => {
                        const benchmarks = model.stats?.benchmarks.livebench;
                        return benchmarks?.[key as keyof typeof benchmarks];
                    })
                    .filter(stat => typeof stat === 'number') as number[];
            }


            if (stats.length > 0) {
                // Define the number of quantiles
                const numQuantiles = 5; // Adjustable
                const step = 1 / numQuantiles;

                const thresholdValues = Array.from({ length: numQuantiles - 1 }, (_, i) => {
                    return quantile(stats.sort((a, b) => a - b), (i + 1) * step);
                })
                    .filter(value => value !== undefined) as number[];
                thresholds[key] = thresholdValues
            }
        })

        if (Object.keys(thresholds).length === 0) {
            return null;
        }

        return thresholds;
    }, [badgeStats]);

    const getRelativeDescription = (value: number | null | undefined, key: string): string => {
        if (value === null || value === undefined) {
            return "-";
        }

        if (!thresholds || !thresholds[key]) {
            return "Not Available"
        }

        const thresholdsForKey = thresholds[key];

        if (key === 'throughput') {
            if (value < thresholdsForKey[0]) return "Very slow speed";
            if (value < thresholdsForKey[1]) return "Slow speed";
            if (value < thresholdsForKey[2]) return "Moderate speed";
            if (value < thresholdsForKey[3]) return "Fast speed";
            return "Extremely fast speed";
        }
        if (key === 'latency') {
            if (value < thresholdsForKey[0]) return "Very low latency";
            if (value < thresholdsForKey[1]) return "Low latency";
            if (value < thresholdsForKey[2]) return "Moderate latency";
            if (value < thresholdsForKey[3]) return "High latency";
            return "Very high latency";
        }
        if (key === 'context_window_tokens') {
            if (value < thresholdsForKey[0]) return "Very small context";
            if (value < thresholdsForKey[1]) return "Small context";
            if (value < thresholdsForKey[2]) return "Moderate context";
            if (value < thresholdsForKey[3]) return "Large context";
            return "Very large context";
        } else { // Generic, not used but can be used
            if (value < thresholdsForKey[0]) return "Very low";
            if (value < thresholdsForKey[1]) return "Low";
            if (value < thresholdsForKey[2]) return "Moderate";
            if (value < thresholdsForKey[3]) return "High";
            return "Very high";
        }

    };

    const getRelativeColor = (value: number | null | undefined, key: string): string => {

        console.log("getRelativeColor", value, key);

        if (value === null || value === undefined) {
            return "bg-gray-600"; // Default color
        }

        console.log("thresholds[key]", thresholds);


        if (!thresholds || !thresholds[key]) {
            return "bg-gray-600"; // Default color
        }

        const thresholdsForKey = thresholds[key];

        if (value < thresholdsForKey[0]) return "bg-red-600";
        if (value < thresholdsForKey[1]) return "bg-orange-600";
        if (value < thresholdsForKey[2]) return "bg-amber-600";
        if (value < thresholdsForKey[3]) return "bg-lime-600";
        return "bg-green-600";
    };

    const getRanking = (benchmark: string): number => {
        const availableModels = originalModels.filter(m => m.isAvailable)
        const sortedModels = [...new Set(availableModels)]
            .sort((a, b) => {
                if (benchmark in a.stats.benchmarks.livebench && benchmark in b.stats.benchmarks.livebench) {
                    const aBenchmark = a.stats?.benchmarks?.livebench?.[benchmark as keyof typeof a.stats.benchmarks.livebench] || 0;
                    const bBenchmark = b.stats?.benchmarks?.livebench?.[benchmark as keyof typeof b.stats.benchmarks.livebench] || 0;
                    return Number(bBenchmark) - Number(aBenchmark); // Sort descending by global benchmark
                } else {
                    return 0;
                }
            });

        const modelIndex = sortedModels.findIndex(m => m.apiIdentifier === model.apiIdentifier); // Assuming apiIdentifier is unique
        return modelIndex + 1; // Add 1 to make it a rank (starting from 1)
    };


    const globalRanking = useMemo(() => getRanking('global'), [model]);

    const { width: windowWidth } = useWindowSize();

    const isMobile = windowWidth < 768

    // Blended 1:3
    const price = (((model.stats.pricing.input ?? 0) + (model.stats.pricing.output ?? 0) * 3) / 4);

    return (
        <HoverCard openDelay={0} closeDelay={0} defaultOpen={isMobile ? false : undefined}>
            <HoverCardTrigger asChild>
                {children}
            </HoverCardTrigger>
            <HoverCardContent className="max-w-md w-full" side="right" collisionBoundary={contentRef.current} sideOffset={57}>
                <span className="inline-flex justify-between w-full">
                    <span className="inline-flex items-center gap-2 w-5/6">
                        <span>
                            <ProviderLogo provider={model.provider} />
                        </span>
                        <p className="font-semibold text-base/tight whitespace-nowrap">{model.label}</p>
                        <p className="font-mono text-muted-foreground text-xs font-light truncate">{model.id}</p>
                    </span>
                    {model.stats.benchmarks.livebench.global && model.isAvailable && <Badge variant={'secondary'} className="gap-1 py-0.5 pr-1.5 pl-2.5 flex flex-row flex-nowrap">
                        <p className="text-sm text-nowrap"><span className="text-sm font-light">#</span> {globalRanking}</p>
                        <AwardIcon size={12} />
                    </Badge>}
                </span>
                <span className='text-xs flex flex-row items-center mt-1 justify-between'>
                    <span className="flex gap-3">
                        <span className={cn('flex flex-row items-center gap-1', !model.isAvailable && 'text-muted-foreground/75')}>
                            {model.isAvailable ? <CheckIcon size={12} /> : <XIcon size={12} />}
                            <p>{model.isAvailable ? 'Available' : 'Unavailable'}</p>
                        </span>
                        {model.stats.isExperimental && <span className='flex flex-row items-center gap-1'>
                            <FlaskConicalIcon size={10} />
                            <p>Experimental</p>
                        </span>}
                    </span>
                    <span className="text-xs inline-flex items-baseline">
                        {price ?
                            <>
                                <p className="text-sm font-semibold">${price.toFixed(2)}</p>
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

                {model.stats.benchmarks.livebench.global &&
                    <span className="grid grid-cols-5 my-6">
                        {Object.entries(model.stats.benchmarks.livebench)
                            .filter(([key, value]) => !!value && benchmarkStats.includes(key))
                            .map(([key, value]) => (
                                value && isNumber(value) && <span className="flex flex-col justify-center items-center relative" key={key}>
                                    <span className="inline-flex items-center relative">
                                        <span className={cn('absolute -left-4 size-3 rounded-full', getRelativeColor(value, key))} />
                                        <p className="text-2xl">{value.toFixed(0)}</p>
                                    </span>
                                    <p className="text-xs">
                                        {key.replace(/([A-Z])/g, ' $1')
                                            .replace(/^./, str => str.toUpperCase())}
                                    </p>
                                    <span className="absolute right-1 -top-1 text-[0.65rem] bg-muted rounded-full px-1 font-mono">#{getRanking(key)}</span>
                                </span>
                            ))
                        }
                    </span>}
                <span className='flex flex-wrap gap-1.5 text-foreground/90 text-xs mt-2'>
                <Settings2Icon size={16}/>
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
                            {(index !== 0 || Object.entries(model.capabilities).filter(([key, value]) => typeof value === 'boolean' && value).length !== 0) && '•'}
                            <span className='flex flex-row items-center gap-0.5'>{item}</span>
                        </React.Fragment>
                    ))}
                </span>
                {model.alert &&
                    <Alert className="mt-3 p-3">
                        <InfoIcon className="h-4 w-4" />
                        <AlertTitle className="text-sm">{model.alert.title}</AlertTitle>
                        <AlertDescription className="text-xs">
                            {model.alert.description}
                        </AlertDescription>
                    </Alert>}
            </HoverCardContent>
        </HoverCard>
    )
}