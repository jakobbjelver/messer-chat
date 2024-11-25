import { Calculator } from "lucide-react";
import { Card, CardContent } from "../ui/card";

export function Calculate({
    content
}: { content?: string }) {

    return (
        <Card>
            <CardContent className="font-semibold text-xl pt-3 pb-3 inline-flex gap-2 items-center">
                <Calculator size={18}/>
                {content}
            </CardContent>
        </Card>
    );
}
