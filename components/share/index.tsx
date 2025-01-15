"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { LoaderIcon, ShareIcon } from "lucide-react";
import { Button } from "../ui/button";
import { useDialog } from "@/hooks/use-dialog";
import { BetterTooltip } from "../ui/tooltip";
import { DialogTitle } from "@radix-ui/react-dialog";
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import { Info } from "lucide-react";

export const Share = () => {

    const { open, toggleDialog } = useDialog('share')

    return (
        <Dialog onOpenChange={toggleDialog} open={open}>
            <BetterTooltip content="Share">
                <DialogTrigger asChild>
                    <Button
                        variant="outline"
                        size={'icon'}
                        className="relative md:size-8 size-10"
                    >
                        <ShareIcon />
                    </Button>
                </DialogTrigger>
            </BetterTooltip>
            <DialogContent className="md:max-w-2xl w-full max-w-screen-md h-[500px] flex flex-col">
                <DialogHeader className="w-fit relative font-bold text-lg">
                    <DialogTitle>Share chat</DialogTitle>
                    {false &&
                        <span className="animate-spin absolute -right-7 -top-1.5">
                            <LoaderIcon size={18} />
                        </span>}
                </DialogHeader>
                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Coming soon</AlertTitle>
                    <AlertDescription>
                        This feature is under development.
                    </AlertDescription>
                </Alert>
            </DialogContent>
        </Dialog>
    );
};