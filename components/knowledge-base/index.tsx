"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { BookA, BookPlus, LibraryBig } from "lucide-react";
import { Button } from "../ui/button";
import { KnowledgeBase as KnowledgeBaseType } from "@/lib/db/schema";
import { useEffect, useState } from "react";
import { Badge } from "../ui/badge";
import { KnowledgeBaseContent } from "./content";
import { FilesContent } from "./files";
import { useDialog } from "@/hooks/use-dialog";
import { BetterTooltip } from "../ui/tooltip";
import useHotkeys from "@/hooks/use-hotkeys";
import { Hotkeys } from "@/lib/config/hotkeys-config";
import { toast } from "sonner";
import { useLocalStorage } from "usehooks-ts";

export const KnowledgeBase = ({
    selectedKnowledgeBaseIds,
}: {
    selectedKnowledgeBaseIds: string[] | [];
}) => {

    const [selectedKnowledgeBase, setSelectedKnowledgeBase] = useState<KnowledgeBaseType | null>(null)
    const [inUseIds, setInUseIds] = useLocalStorage<string[]>('knowledge-base-ids', [])

    const { open, toggleDialog } = useDialog('knowledge-base')

    const deselectAllKnowledgeBaseIds = async () => {
        setInUseIds([])
        toast.success("All knowledge bases deselected")
    }

    const hotkeys = {
        [Hotkeys.TOGGLE_KNOWLEDGE_BASE]: toggleDialog,
        [Hotkeys.DESELECT_KNOWLEDGE_BASES]: deselectAllKnowledgeBaseIds,
    };

    useHotkeys(hotkeys);

    return (
        <Dialog onOpenChange={() => toggleDialog()} defaultOpen={open} open={open}>
            <BetterTooltip content="Knowledge bases">
                <DialogTrigger asChild>
                    <Button
                        variant="outline"
                        size={'icon'}
                        className="relative md:size-8 size-10"
                    >
                        <LibraryBig />
                        {inUseIds?.length ?
                            <Badge variant={'secondary'} className="absolute -top-2 -right-2 px-2 scale-75 font-mono">
                                {inUseIds.length}
                            </Badge> : null}
                    </Button>
                </DialogTrigger>
            </BetterTooltip>
            <DialogContent className="md:max-w-lg w-full max-w-screen-sm">
                {!selectedKnowledgeBase ?
                    <KnowledgeBaseContent
                        inUseIds={inUseIds}
                        setInUseIds={setInUseIds}
                        onSelect={setSelectedKnowledgeBase} />
                    : <FilesContent
                        onGoBack={() => setSelectedKnowledgeBase(null)}
                        knowledgeBase={selectedKnowledgeBase} />
                }
            </DialogContent>
        </Dialog>
    );
};