import { Search as SearchIcon } from "lucide-react";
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
import { ThinkingMessage } from "../message";

export function Search({
    content,
    time
}: { content?: string,
    time: string | null
 }) {

    if(!content) {
        return (
            <ThinkingMessage time={time}>
                <SearchIcon size={18} />
                Searching
            </ThinkingMessage>
        )
    }

    const searchResponse = content as unknown as bing.SearchResponse

    return (
        <Card>
            <CardHeader className={`inline-flex flex-row gap-2 items-center pb-2`}>
                    <div className="inline-flex flex-row gap-2 items-center">
                        <SearchIcon size={18} />
                        <span className="truncate max-w-xl">{`Searched for "${searchResponse.queryContext.originalQuery}"`}</span>
                    </div>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                        <AccordionTrigger className="text-sm">Looked at {searchResponse.webPages.value?.length} pages</AccordionTrigger>
                        <AccordionContent>
                            <ol className="list-decimal">
                                {searchResponse.webPages.value.map((page) => (
                                    <li key={page.id} className="my-2 underline underline-offset-2">
                                        <Link href={page.url}>{page.name}</Link>
                                    </li>
                                ))}
                            </ol>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </CardContent>
           {searchResponse.relatedSearches?.value.length > 0 &&  
           <CardFooter className="flex flex-row gap-3 items-center -mt-3">
                <p className="text-nowrap text-sm">
                    Related searches
                </p>
                <div className="overflow-x-scroll flex flex-row gap-2 py-2">
                    {searchResponse.relatedSearches?.value.map((page) => (
                        <Link href={page.webSearchUrl} key={page.text}>
                            <Badge className="text-nowrap" variant={'secondary'}>
                                {page.displayText}
                            </Badge>
                        </Link>
                    ))}
                </div>

            </CardFooter>}
        </Card>
    );
}
