"use client";
import { AlertCircle, ChevronRight, Info } from "lucide-react";
import { DataTable } from "./data-table";
import { columns, ShareChat } from "./columns";
import { useState } from "react";
import { RowSelectionState } from "@tanstack/react-table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Trash } from "lucide-react";
import { useDialog } from "@/hooks/use-dialog";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import useSWR, { useSWRConfig } from "swr";
import { deleteSharesAction, getSharesAndChatsForUserAction } from "@/app/(share)/actions";
import { BetterTooltip } from "@/components/ui/tooltip";
import { LoadingButton } from "@/components/ui/loading-button";
import { Button } from "@/components/ui/button";
import { useServerAction } from "@/hooks/use-server-action";
import { toast } from "sonner";
import { LoaderIcon } from "@/components/icons";

export const SharedChatsSettings = () => {

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

    const { mutate: globalMutate } = useSWRConfig()

    const {
        data: shareChats,
        error,
        isLoading: isInitializing,
        mutate
    } = useSWR<ShareChat[] | undefined>('allShares', getSharesAndChatsForUserAction);

    const { toggleDialog, open } = useDialog('manage-shared-chats')

    const isEmpty = !(shareChats && shareChats.length !== 0)

    const selectionCount = Object.keys(rowSelection).length

    const {
        execute: deleteShares,
        pending: isDeleting,
        error: deleteShareError,
        resetError: resetDeleteShareError,
    } = useServerAction(deleteSharesAction);

    const handleDelete = async (shareIds?: string[]) => {
        const idsToDelete = shareIds || Object.keys(rowSelection).filter(key => rowSelection[key]);

        if (idsToDelete.length === 0) return;

        resetDeleteShareError();

        const subject = idsToDelete.length > 1 ? 'links' : 'link'

        const chatIds = shareChats?.filter(sharedChat => idsToDelete?.includes(sharedChat.share.id)).map(sharedChat => sharedChat.chat.id)

        try {
            await deleteShares(idsToDelete);
            mutate((prevShareChats) => {
                if (!prevShareChats) return []
                return prevShareChats.filter(sharedChat => !idsToDelete.includes(sharedChat.share.id))
            }, {
                optimisticData: (prevShareChats) => {
                    if (!prevShareChats) return []
                    return prevShareChats.filter(sharedChat => !idsToDelete.includes(sharedChat.share.id))
                },
                revalidate: true,
            });

            chatIds?.forEach((chatId) => {
                globalMutate(`${chatId}`);
            })
            toast.success(`Shared ${subject} deleted`);
        } catch (error) {
            console.error("Failed to delete share:", error);
            toast.error(`Failed to delete shared ${subject}`)
        }
    };

    return (
        <Dialog onOpenChange={toggleDialog} open={open}>
            <DialogTrigger asChild>
                <span className="flex flex-row items-center justify-between w-full my-2 group cursor-pointer">
                    <p className="group-hover:underline underline-offset-2 text-muted-foreground">Manage public links to chats</p>
                    <ChevronRight />
                </span>
            </DialogTrigger>
            <DialogContent className="md:max-w-3xl w-full max-w-screen-md min-h-[200px] h-fit flex flex-col">
                <DialogHeader className="w-fit relative font-bold text-lg">
                    <DialogTitle>Shared chats</DialogTitle>
                </DialogHeader>
                {!isInitializing &&
                    <>
                        {!isEmpty && <DialogDescription>
                            Any new messages from you will stay private.
                        </DialogDescription>}
                    </>}
                <div className="relative min-h-44">
                    <div className='absolute h-6 bg-gradient-to-b top-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
                    {isInitializing ?
                        <span className="absolute flex left-1/2 top-1/3">
                            <span className="animate-spin">
                            <LoaderIcon size={18} />
                            </span>
                        </span>
                        : error ?
                            <>
                                <span className="bg-background text-center items-center justify-center flex flex-row gap-3 absolute top-1/3 left-1/2 -translate-x-1/2">
                                    <AlertCircle className="text-red-600" />
                                    Something went wrong
                                </span>
                            </>
                            : isEmpty ?
                                <span className="bg-background text-center items-center justify-center flex flex-row gap-3 absolute top-1/3 left-1/2 -translate-x-1/2">
                                    <Info />
                                    No chats shared yet
                                </span>
                                :
                                <DataTable
                                    columns={columns}
                                    setRowSelection={setRowSelection}
                                    rowSelection={rowSelection}
                                    onDelete={handleDelete}
                                    data={shareChats || []} />}
                    <div className='absolute h-6 bg-gradient-to-t bottom-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
                </div>
                {!isEmpty && <div className="flex flex-row w-full items-center justify-end gap-3">
                    <LoadingButton onClick={() => handleDelete()} disabled={!selectionCount || isDeleting} loading={isDeleting} variant={'destructive'}>
                        <Trash />
                        Delete
                        {selectionCount !== 0 && <p className="font-mono">{'(' + selectionCount + ')'}</p>}
                    </LoadingButton>
                </div>}
            </DialogContent>
        </Dialog>

    )
}