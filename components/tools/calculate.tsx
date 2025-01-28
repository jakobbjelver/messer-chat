import { Calculator } from "lucide-react";
import { Card, CardContent, CardFooter } from "../ui/card";
import { CalculateResponse } from "@/app/(chat)/api/chat/route";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { ThinkingMessage } from "../message";

export function Calculate({
    content,
    time
}: { content?: string,
    time: string | null
 }) {

    if(!content) {
        return (
            <ThinkingMessage time={time}>
                <Calculator size={18} />
                Calculating
            </ThinkingMessage>
        )
    }

    const calculation = content as unknown as CalculateResponse

    return (
        <Card className="max-w-fit">
            <CardContent className="font-semibold text-xl pt-6 pb-0 inline-flex gap-2 items-center skeleton-bg min-w-44">
                <Calculator size={18} />
                {calculation.result}
            </CardContent>
            <CardFooter>
                <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1">
                        <AccordionTrigger className="text-sm w-full">Expression</AccordionTrigger>
                        <AccordionContent>
                            {calculation.expression}
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </CardFooter>
        </Card>
    );
}
