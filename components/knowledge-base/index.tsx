"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { BookPlus } from "lucide-react";
import { Button } from "../ui/button";
import { KnowledgeBase as KnowledgeBaseType } from "@/lib/db/schema";
import { useState } from "react";
import { Badge } from "../ui/badge";
import { KnowledgeBaseContent } from "./content";
import { FilesContent } from "./files";

export const KnowledgeBase = ({
    selectedKnowledgeBaseIds,
}: {
    selectedKnowledgeBaseIds: string[] | [];
}) => {

    const [selectedKnowledgeBase, setSelectedKnowledgeBase] = useState<KnowledgeBaseType | null>(null)

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size={'icon'}
                    className="relative md:size-8 size-10"
                >
                    <BookPlus />
                    <Badge className="absolute -top-2.5 -right-2.5 px-2 scale-75">{selectedKnowledgeBaseIds?.length || 0}</Badge>
                </Button>
            </DialogTrigger>
            <DialogContent className="md:max-w-lg w-full max-w-screen-sm">
                <DialogHeader className="sr-only">Dialog Header</DialogHeader>
                {!selectedKnowledgeBase ?
                    <KnowledgeBaseContent
                        selectedKnowledgeBaseIds={selectedKnowledgeBaseIds}
                        onSelect={setSelectedKnowledgeBase} />
                    : <FilesContent
                        onGoBack={() => setSelectedKnowledgeBase(null)}
                        knowledgeBase={selectedKnowledgeBase} />
                }
            </DialogContent>
        </Dialog>

    );
};