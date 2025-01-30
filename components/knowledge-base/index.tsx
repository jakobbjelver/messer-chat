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
import { saveSelectedKnowledgeBaseIds } from "@/app/(chat)/actions";
import { BetterTooltip } from "../ui/tooltip";
import useHotkeys from "@/hooks/use-hotkeys";
import { Hotkeys } from "@/lib/config/hotkeys-config";
import { toast } from "sonner";

export const KnowledgeBase = ({
    selectedKnowledgeBaseIds,
}: {
    selectedKnowledgeBaseIds: string[] | [];
}) => {

    const [selectedKnowledgeBase, setSelectedKnowledgeBase] = useState<KnowledgeBaseType | null>(null)
    const [inUseIds, setInUseIds] = useState<string[]>(selectedKnowledgeBaseIds)

    const { open, toggleDialog } = useDialog('knowledge-base')

    const deselectAllKnowledgeBaseIds = () => {
        saveSelectedKnowledgeBaseIds([])
        toast.success("All knowledge bases deselected")
    }

    const hotkeys = {
        [Hotkeys.TOGGLE_KNOWLEDGE_BASE]: toggleDialog,
        [Hotkeys.DESELECT_KNOWLEDGE_BASES]: deselectAllKnowledgeBaseIds,
    };

    useHotkeys(hotkeys);

    const saveState = (open: boolean) => {
        !open && saveSelectedKnowledgeBaseIds(inUseIds)
    }

    const handleOpenChange = (isOpen: boolean) => {
        saveState(isOpen); // Call saveState with the new open state
        toggleDialog();    // Toggle the dialog state
    };

    return (
        <Dialog onOpenChange={handleOpenChange} defaultOpen={open} open={open}>
            <BetterTooltip content="Knowledge bases">
                <DialogTrigger asChild>
                    <Button
                        variant="outline"
                        size={'icon'}
                        className="relative md:size-8 size-10"
                    >
                        <LibraryBig />
                        {selectedKnowledgeBaseIds?.length ?
                            <Badge variant={'secondary'} className="absolute -top-2 -right-2 px-2 scale-75 font-mono">
                                {selectedKnowledgeBaseIds.length}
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