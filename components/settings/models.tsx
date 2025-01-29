"use client";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { SharedChatsSettings } from "../share/settings";
import { CheckIcon, CircleGaugeIcon, InfoIcon, ScalingIcon, SearchIcon, SquareMousePointerIcon, TerminalIcon, Trash, XIcon, ZapIcon } from "lucide-react";
import { Model, models, ModelStats } from "@/lib/ai/models";
import { Badge } from "../ui/badge";
import { ProviderLogo } from "../icons";
import { cn } from "@/lib/utils";
import React, { startTransition, useEffect, useMemo, useOptimistic, useState } from "react";
import { quantile } from 'd3-array';
import { Input } from "../ui/input";
import { saveModelId } from "@/app/(chat)/actions";

export const ModelsSettings = ({ selectedModelId }: { selectedModelId: string }) => {

    const [searchQuery, setSearchQuery] = useState('')
    const [filteredModels, setFilteredModels] = useState<Model[]>(models);
    const [optimisticModelId, setOptimisticModelId] = useOptimistic(selectedModelId);

    const usedModel = useMemo(
        () => models.find((model) => model.id === optimisticModelId),
        [optimisticModelId],
    );

    useEffect(() => {

        const filterModels = () => {
            if (!searchQuery) {
                setFilteredModels(models);
                return;
            }

            const lowerCaseQuery = searchQuery.toLowerCase();

            const filtered = models.filter((model) => {
                return (
                    model.label.toLowerCase().includes(lowerCaseQuery) ||
                    model.provider.toLowerCase().includes(lowerCaseQuery)
                );
            });

            setFilteredModels(filtered);
        }

        filterModels();
    }, [searchQuery]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    const handleUseModel = (modelId: string) => {
        console.log("Selecting model ID: ", modelId)

        startTransition(() => {
            setOptimisticModelId(modelId);
            saveModelId(modelId);
        });
    }

    console.log("Selected model: ", usedModel?.label)


    return (
        <div className="space-y-4 mb-3 overflow-x-hidden">
            <span className="space-y-2">
                <p className="w-full text-lg">Models</p>
                <p className="w-full text-muted-foreground text-pretty-">Learn more about the models&apos; strengths and weaknesses and choose which one fits your case the best.</p>
            </span>
            <div className='p-3 flex items-center relative'>
                <SearchIcon size={18} className="absolute text-muted-foreground ml-2" />
                <Input
                    placeholder="Search"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="flex-grow pl-8 bg-muted"
                />
                {searchQuery && <Button onClick={() => setSearchQuery('')} variant={'ghost'} size={'icon'} className="absolute right-3 scale-75"><XIcon /></Button>}
            </div>
            {filteredModels.map(model => (
                <ModelItem
                    key={model.id}
                    onUseModel={handleUseModel}
                    model={model}
                    isInUse={model.id === usedModel?.id}
                />
            )
            )}
            {filteredModels.length === 0 && <span className="flex flex-row justify-center items-center gap-2"><InfoIcon size={18} />No models found</span>}
        </div>
    );
};

const ModelItem = ({ model, isInUse, onUseModel }: { model: Model, isInUse: boolean, onUseModel: (modelId: string) => void }) => {

    const badgeStats = ['throughput', 'latency', 'context_window_tokens']

    const thresholds = useMemo(() => {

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
    }, [models, badgeStats]);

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
        <React.Fragment key={model.id}>
            <Separator />
            <div>
                <span className="inline-flex items-center gap-3 max-w-full">
                    <ProviderLogo provider={model.provider} />
                    <p className="font-semibold text-base/tight whitespace-nowrap">{model.label}</p>
                    <p className="font-mono text-muted-foreground text-xs font-light truncate">{model.apiIdentifier}</p>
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
                            {index !== arr.length - 1 && '•'}
                        </React.Fragment>
                    ))}
                </span>
                <Button
                    onClick={() => onUseModel(model.id)}
                    variant={'secondary'}
                    disabled={isInUse || !model.isAvailable}
                    className="w-full mt-4"
                >
                    {isInUse ? <CheckIcon/> : <SquareMousePointerIcon/>}
                    {isInUse ? 'Using' : 'Use'}
                </Button>
            </div>
        </React.Fragment>
    )
}
