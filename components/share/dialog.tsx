"use client";

import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { AlertCircle, Check, Copy, CopyCheck, Link, RefreshCcw, RotateCcw, RotateCw, ShareIcon, Trash } from "lucide-react";
import { Button } from "../ui/button";
import { useDialog } from "@/hooks/use-dialog";
import { BetterTooltip } from "../ui/tooltip";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { Input } from "../ui/input";
import { Share } from "@/lib/db/schema";
import useSWR, { useSWRConfig } from "swr";
import { toast } from "sonner";
import { useCopyToClipboard, useIsClient } from "usehooks-ts";
import { LoadingButton } from "../ui/loading-button";
import { useActionState, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { createShareAction, deleteSharesAction, getShareByChatIdAction, updateShareAction } from "@/app/(share)/actions";
import { useServerAction } from "@/hooks/use-server-action";
import { getShareUrl, isValidUUID } from "@/lib/utils";
import { ShareChat } from "./settings/columns";
import { Hotkeys } from "@/lib/config/hotkeys-config";
import useHotkeys from "@/hooks/use-hotkeys";
import { LoaderIcon } from "../icons";

export function ShareDialog({
    chatId,
}: {
    chatId?: string | undefined,
}) {

    const { open, toggleDialog } = useDialog('share')

    const { mutate: globalMutate } = useSWRConfig()

    const { data: share, error, isLoading: isInitializing, mutate } = useSWR<Share | null>(
        chatId,
        getShareByChatIdAction
    );

    const [_, copyToClipboard] = useCopyToClipboard();

    const [isCopied, setCopied] = useState<boolean>(false)

    const isCreated = !!share

    const shareUrl = getShareUrl(isCreated ? share?.id : '...')

    const {
        execute: createShare,
        pending: isCreating,
        error: createShareError,
        resetError: resetCreateShareError,
    } = useServerAction(createShareAction);

    const {
        execute: updateShare,
        pending: isUpdating,
        error: updateShareError,
        resetError: resetUpdateShareError,
    } = useServerAction(updateShareAction);

    const {
        execute: deleteShares,
        pending: isDeleting,
        error: deleteShareError,
        resetError: resetDeleteShareError,
    } = useServerAction(deleteSharesAction);

    const handleCreateShare = async () => {
        if (!chatId) return;
        resetCreateShareError();
        try {
            const newShare = await createShare(chatId);
            if (newShare) {
                mutate(newShare, {
                    optimisticData: () => newShare,
                    revalidate: true,
                });
                globalMutate('allShares');
                toast.success("Share link created");

            }
        } catch (error) {
            console.error("Failed to create share:", error);
            toast.error("Failed to share chat")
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
            await deleteShares([share.id]);
            mutate(null, {
                optimisticData: () => null,
                revalidate: true,
            });
            globalMutate('allShares');
            toast.success("Share link deleted");
        } catch (error) {
            console.error("Failed to delete share:", error);
            toast.error("Failed to delete share link")
        }
    };

    const handleUpdateShare = async () => {
        if (!share?.id) return;

        resetCreateShareError();
        try {
            const updatedShare = await updateShare(share.id);

            if (share && updatedShare) {
                mutate({ ...share, ...updatedShare }, { optimisticData: { ...share, ...updatedShare }, revalidate: false });
                globalMutate('allShares');
                toast.success("Share link updated");
            }

        } catch (error) {
            console.error("Failed to update share:", error);
            toast.error("Failed to update share link")
        }
    };

    const hotkeys = {
        [Hotkeys.TOGGLE_SHARE]: toggleDialog,
        [Hotkeys.UPDATE_SHARED_CHAT]: handleUpdateShare,
    };

    useHotkeys(hotkeys);

    if (!chatId || !isValidUUID(chatId)) return null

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
                        {isCreated && <DialogDescription className="text-sm text-muted-foreground -mt-3">
                            Last updated {formatDistanceToNow(share.updatedAt)} ago on {format(share.updatedAt, 'EEEE do, LLLL yyyy')}.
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
                        : error ?
                            <span className="flex flex-col items-center justify-center gap-2">
                                <AlertCircle className="text-red-600" />
                                <p className="font-semibold">An error occured</p>
                                <p>Something went wrong</p>
                            </span> : <span className="absolute flex left-1/2 top-8">
                                <span className="animate-spin">
                                    <LoaderIcon size={18} />
                                </span>
                            </span>}
                </div>
                {isCreated && <div className="flex flex-row w-full items-center justify-end gap-3">
                    <LoadingButton onClick={handleUpdateShare} loading={isUpdating} variant={'outline'}>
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