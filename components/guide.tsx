"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useDialog } from "@/hooks/use-dialog";
import { DialogTitle } from "@radix-ui/react-dialog";
import ReactMarkdown from "react-markdown";
import useSWR from "swr";
import { LoaderIcon } from "./icons";
import remarkGfm from "remark-gfm";

export const Guide = ({ children }: { children: React.ReactNode }) => {

    const { open, toggleDialog } = useDialog('guide')

    const getGuide = async () => {
        const res = await fetch('/docs/guide.md');
        return await res.text();
    }

    const {
        data: guideText,
        isLoading,
        error,
    } = useSWR<string>(`/docs/guide`, getGuide, {
        revalidateOnFocus: true,
    });

    const renderLoading = () => (
        <div className="w-full h-full relative">
            <div className="absolute flex left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="animate-spin">
                    <LoaderIcon size={18} />
                </span>
            </div>
        </div>
    )

    return (
        <Dialog onOpenChange={toggleDialog} open={open}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="md:max-w-2xl w-full max-w-screen-md md:h-5/6 h-full max-h-screen flex flex-col pr-0 pl-4">

                <DialogHeader className="w-fit relative font-bold text-lg ml-4">
                    <DialogTitle>Guide</DialogTitle>
                </DialogHeader>
                {isLoading ?
                    renderLoading()

                    :
                    <ReactMarkdown remarkPlugins={[remarkGfm]} className="prose prose-default overflow-y-auto px-5 prose-strong:leading-3 prose-ul:mt-0 prose-p:mb-3">
                        {guideText}
                    </ReactMarkdown>
                }
            </DialogContent>
        </Dialog>
    );
};