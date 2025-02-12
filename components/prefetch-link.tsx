// components/PrefetchLink.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react"
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import useSWR from "swr";
import { getLinkMetadata } from "@/app/(chat)/actions";
import _ from 'lodash'
import { cn } from "@/lib/utils";

interface PrefetchLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string;
    children: React.ReactNode;
    className?: string;
}

const PrefetchLink: React.FC<PrefetchLinkProps> = ({ href, children, className, ...props }) => {
    const { data: metadata, error, isLoading } = useSWR(href, getLinkMetadata);

    console.log("metadata", metadata)

    return (
        <HoverCard openDelay={100} open={_.isEmpty(metadata) ? false : undefined}>
            <HoverCardTrigger asChild>
                <Link href={href} {...props} className={cn(className, isLoading && 'cursor-wait')}>{children}</Link>
            </HoverCardTrigger>
            <HoverCardContent className="max-w-80 w-fit" side="right" sideOffset={12}>
                <div className="flex space-x-4">
                    <Avatar> 
                        <AvatarImage src={metadata?.favicon} />
                        <AvatarFallback>{metadata?.siteName && metadata?.siteName[0] ? metadata?.siteName[0].toUpperCase() : '?'}</AvatarFallback>
                    </Avatar>
                    <span className="space-y-1">
                        <span className="text-sm font-semibold">{metadata?.siteName}</span>
                        <span className="text-sm line-clamp-2">
                            {metadata?.title || "No title available."}
                        </span>
                        <span className="text-xs text-muted-foreground line-clamp-3">
                            {metadata?.description || "No description available."}
                        </span>
                    </span>
                </div>
            </HoverCardContent>
        </HoverCard>
    );
};

export default PrefetchLink;