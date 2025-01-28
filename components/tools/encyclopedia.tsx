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
import { wikipedia } from "@agentic/wikipedia";

export function Encyclopedia({
    content,
    time
}: { content?: string,
    time: string | null
 }) {

    if(!content) {
        return (
            <ThinkingMessage time={time}>
                <Compass size={18} />
                Looking for...
            </ThinkingMessage>
        )
    }


    return (
        <Card>
            <CardContent className="mt-2 truncate">
                <code>
                    {JSON.stringify(content)}
                </code>
            </CardContent>
        </Card>
    );
}
