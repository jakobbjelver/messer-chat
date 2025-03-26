"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useDialog } from "@/hooks/use-dialog";
import { DialogTitle } from "@radix-ui/react-dialog";

export const Guide = ({ children }: { children: React.ReactNode }) => {

    const { open, toggleDialog } = useDialog('guide')

    return (
        <Dialog onOpenChange={toggleDialog} open={open}>
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
            <DialogContent className="md:max-w-2xl w-full max-w-screen-md md:h-[500px] h-[750px] max-h-screen flex flex-col pr-0 pl-4">
                <DialogHeader className="w-fit relative font-bold text-lg ml-4">
                    <DialogTitle>Guide</DialogTitle>
                </DialogHeader>
                

            </DialogContent>
        </Dialog>
    );
};