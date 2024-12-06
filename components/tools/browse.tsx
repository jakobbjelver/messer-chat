import { CircleX, Compass, Search as SearchIcon } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { bing } from '@agentic/bing'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import Link from "next/link";
import { Badge } from "../ui/badge";
import { BrowseResponse } from "@/app/(chat)/api/chat/route";
import { ThinkingMessage } from "../message";

export function Browse({
    content
}: { content?: string }) {

    if(!content) {
        return (
            <ThinkingMessage>
                <Compass size={18} />
                Browsing
            </ThinkingMessage>
        )
    }

    const browseResponse = content as unknown as BrowseResponse

    return (
        <Card>
            <CardHeader className={`inline-flex flex-row gap-2 items-center pb-2  ${browseResponse.isError ? 'text-destructive' : ''}`}>
                {!browseResponse.isError ?
                    <div className="inline-flex flex-row gap-2 items-center">
                        <Compass size={18} />
                        <span className="truncate max-w-xl">ojfeojfoejfoejfoejoejfoejfeojfoejfoejfoejfoejopfjeofjeofjeofjeofjeofjeofjeofjeofjeofjeofj</span>
                    </div>
                    : <div className="inline-flex flex-row gap-2 items-center">
                        <CircleX size={18} />
                        Failed to browse
                    </div>}
            </CardHeader>
            <CardContent className="mt-2 truncate">
                <Link href={browseResponse.url || ''} className="underline underline-offset-2 text-sm">
                    {browseResponse.url}
                </Link>
            </CardContent>
        </Card>
    );
}
