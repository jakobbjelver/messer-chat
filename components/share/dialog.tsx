"use client";

import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Check, Copy, CopyCheck, Link, LoaderIcon, RefreshCcw, RotateCcw, RotateCw, ShareIcon, Trash } from "lucide-react";
import { Button } from "../ui/button";
import { useDialog } from "@/hooks/use-dialog";
import { BetterTooltip } from "../ui/tooltip";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { Input } from "../ui/input";
import { Share } from "@/lib/db/schema";
import useSWR from "swr";
import { toast } from "sonner";
import { useServerAction } from "@/hooks/use-server-action";
import { useCopyToClipboard } from "usehooks-ts";
import { LoadingButton } from "../ui/loading-button";
import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { createShareAction, deleteShareAction, getShareByChatIdAction } from "@/app/(share)/actions";

export function ShareDialog({
    chatId,
}: {
    chatId?: string | undefined,
}) {

    if (!chatId) return null

    const { open, toggleDialog } = useDialog('share')

    const { data: share, error, isLoading: isInitializing, mutate } = useSWR<Share | null>(
        chatId,
        getShareByChatIdAction,
        {
            revalidateOnFocus: false
        }
    );

    const [_, copyToClipboard] = useCopyToClipboard();

    const [isCopied, setCopied] = useState<boolean>(false)

    const isCreated = !!share

    const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/share/${isCreated ? share?.id : '...'}`

    const {
        execute: createShare,
        pending: isCreating,
        error: createShareError,
        resetError: resetCreateShareError,
    } = useServerAction(createShareAction);

    const {
        execute: deleteShare,
        pending: isDeleting,
        error: deleteShareError,
        resetError: resetDeleteShareError,
    } = useServerAction(deleteShareAction);

    const handleCreateShare = async () => {
        if (!chatId) return;
        resetCreateShareError();
        try {
            const newShare = await createShareAction(chatId);
            if (newShare) {
                mutate(newShare, { optimisticData: newShare, revalidate: false });
                toast.success("Share link created.");

            }
        } catch (error) {
            console.error("Failed to create share:", error);
        }
    };

    const handleCopyLink = async () => {

        await copyToClipboard(shareUrl);

        setCopied(true)

        toast.success("Share link copied");

        setTimeout(() => {
            setCopied(false)
        }, 2500)

    };

    const handleDeleteShare = async () => {
        if (!share?.id) return;
        resetDeleteShareError();
        try {
            await deleteShare(share.id);
            mutate(null, { optimisticData: null, revalidate: false });
            toast.success("Share link deleted.");
        } catch (error) {
            console.error("Failed to delete share:", error);
        }
    };

    const handleUpdateShare = async () => {
        if (!chatId) return;
        resetCreateShareError();
        try {
            const newShare = await createShare(chatId);
            if (newShare) {
                mutate(newShare, { optimisticData: newShare, revalidate: false });
                toast.success("Share link updated.");

            }
        } catch (error) {
            console.error("Failed to update share:", error);
        }
    };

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
            <DialogContent className="md:max-w-xl w-full max-w-screen-md min-h-[200px] h-fit flex flex-col">
                <DialogHeader className="w-fit relative font-bold text-lg">
                    <DialogTitle>Share chat</DialogTitle>
                </DialogHeader>
                {!isInitializing &&
                <>
                    <DialogDescription>
                        {!isCreated ?
                            'Any new messages from you will stay private.'
                            : 'Update the link to include any new messages.'}
                    </DialogDescription>
                    {isCreated && <DialogDescription className="text-sm text-muted-foreground">
                            Last updated {formatDistanceToNow(share.createdAt)} ago on {format(share.createdAt, 'EEEE do, LLLL yyyy')}.
                        </DialogDescription>}
                        </>}
                <div className="relative">
                    {!isInitializing ?
                        <>
                            <Input
                                className="text-md h-14 text-muted-foreground truncate pr-28"
                                value={shareUrl} readOnly />
                            {isCreated ? <Button size={'sm'} onClick={handleCopyLink} variant={'secondary'} className="absolute right-4 top-2.5">
                                {!isCopied ? <Copy /> : <Check />}
                                Copy
                            </Button>
                                : <LoadingButton onClick={handleCreateShare} loading={isCreating} variant={'secondary'} className="absolute right-3 top-2">
                                    <Link />
                                    Create
                                </LoadingButton>}
                        </>
                        : <span className="animate-spin absolute left-1/2 top-8">
                            <LoaderIcon size={18} />
                        </span>}
                </div>
                {isCreated && <div className="flex flex-row w-full items-center justify-end gap-3">
                    <LoadingButton onClick={handleUpdateShare} loading={isCreating} variant={'outline'}>
                        <RefreshCcw />
                        Update
                    </LoadingButton>
                    <LoadingButton onClick={handleDeleteShare} loading={isDeleting} variant={'destructive'}>
                        <Trash />
                        Delete
                    </LoadingButton>
                </div>}

            </DialogContent>
        </Dialog>
    );
};