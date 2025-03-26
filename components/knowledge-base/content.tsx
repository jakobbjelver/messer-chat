"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/utils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { BookPlus, FolderPlusIcon, Loader, Plus, X } from "lucide-react";
import { Button } from "../ui/button";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { KnowledgeBase as KnowledgeBaseType } from "@/lib/db/schema";
import { Dispatch, Key, SetStateAction, useActionState, useEffect, useState } from "react";
import { Input } from "../ui/input";
import { addKnowledgeBase, KnowledgeBaseActionState, removeKnowledgeBase } from "@/app/(chat)/actions";
import { toast } from "sonner";
import Form from "next/form";
import { LoaderIcon } from "../icons";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";
import { ListBlobResultBlob } from "@vercel/blob";
import { useLocalStorage } from "usehooks-ts";

export const KnowledgeBaseContent = ({
    onSelect,
    inUseIds,
    setInUseIds,
}: {
    onSelect: (knowledgeBase: KnowledgeBaseType) => void;
    inUseIds: string[]
    setInUseIds: Dispatch<SetStateAction<string[]>>
}) => {
    const {
        data: knowledgeBases,
        mutate,
        isLoading,
    } = useSWR<
        Array<KnowledgeBaseType>
    >('/api/knowledge-bases', fetcher, {
        revalidateOnFocus: false,
        fallbackData: [],
    });

    const [isNew, setIsNew] = useState<boolean>(false)
    const [isDeleting, setDeleting] = useState<boolean>(false)
    const [_, saveSelectedKnowledgeBaseIds] = useLocalStorage<string[]>('knowledge-base-ids', [])

    const [state, formAction] = useActionState<KnowledgeBaseActionState, FormData>(
        addKnowledgeBase,
        {
            status: 'idle',
        },
    );

    useEffect(() => {
        // Syncs/corrects local state and cookies with db
        // Prevents inexisting knowledge bases from being selected in cookies, 
        // and therefore unable to be deselcted
        // Happens when KB is deleted on other client while selected on this client
        if (!knowledgeBases || !inUseIds) {
          return; // Exit if knowledgeBases or inUseIds are not available
        }
    
        const knowledgeBaseIds = knowledgeBases.map(knowledgeBase => knowledgeBase.id);
    
        // Filter out IDs from inUseIds that are not in knowledgeBaseIds
        const validInUseIds = inUseIds.filter(id => knowledgeBaseIds.includes(id));
    
        // Check if any IDs were filtered out
        if (validInUseIds.length !== inUseIds.length) {
          // If any IDs were filtered out, save cookies with the filtered array
          saveSelectedKnowledgeBaseIds(validInUseIds);
          // Also save local state
          setInUseIds(validInUseIds)
        }
    
      }, [knowledgeBases, inUseIds, saveSelectedKnowledgeBaseIds, setInUseIds]);

    useEffect(() => {
        if (state.status === 'failed') {
            toast.error(`Failed to add knowledge base`);
        } else if (state.status === 'invalid_data') {
            toast.error('Failed validating submission');
        } else if (state.status === 'success') {
            toast.success(`Knowledge base added`);
            setIsNew(false)
            mutate()
        }
    }, [state, mutate]);

    const handleSubmit = (formData: FormData) => {
        formAction(formData);
    };

    const handleDelete = async (knowledgeBaseId: string) => {
        try {

            setDeleting(true)
            await removeKnowledgeBase(knowledgeBaseId)

            const listUrl = `/api/knowledge-bases/files/list?knowledgeBaseId=${knowledgeBaseId}`

            const response = await fetch(listUrl, {
                method: 'GET',
            });

            const files = await response.json() as Array<ListBlobResultBlob>
            const fileUrls = files.map(file => file.url)

            const deleteUrl = `/api/knowledge-bases/files/delete?fileUrls=${encodeURIComponent(JSON.stringify(fileUrls))}&knowledgeBaseId=${knowledgeBaseId}`;

            await fetch(deleteUrl, {
                method: 'DELETE',
            });

            mutate()

            toast.info(`Knowledge base deleted`);

        } catch (error) {
            toast.error('Failed deleting knowledge base');
        } finally {
            setDeleting(false)
        }
    }



    return (
        <>
            <DialogHeader className="w-fit relative pb-3">
                <DialogTitle>Knowledge Bases</DialogTitle>
                {(isDeleting || isLoading) &&
                    <span className="animate-spin absolute -right-7 -top-1.5">
                        <LoaderIcon size={18} />
                    </span>}
            </DialogHeader>
            <div className="h-[400px] relative">
                <div className='absolute h-6 bg-gradient-to-b top-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
                {!isLoading ? (
                    <DataTable
                        columns={columns}
                        inUseIds={inUseIds}
                        setInUseIds={setInUseIds}
                        onSelect={onSelect}
                        onDelete={handleDelete}
                        data={knowledgeBases || []} />
                ) : (
                    <div className="space-y-5 mt-4 py-4">
                        {Array.from({ length: 5 }, (_: any, i: Key | null | undefined) => (
                            <Skeleton key={i} className="w-full h-8 rounded-md" />
                        ))}
                    </div>
                )}
                <div className='absolute h-6 bg-gradient-to-t bottom-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
            </div>
            <DialogFooter className="h-12 z-20 items-end">
                {!isNew ?
                    <div className="flex flex-row items-center justify-between w-full">
                        <p>
                            <span className="font-mono">
                                {inUseIds?.length || 0}/{knowledgeBases?.length}
                            </span>
                            {` `}
                            in use
                        </p>
                        <Button disabled={isLoading} variant={'secondary'} onClick={() => setIsNew(true)}>
                            <FolderPlusIcon />
                            New
                        </Button>
                    </div>
                    : <Form action={handleSubmit} className="flex flex-row items-center justify-between gap-5 w-full">
                        <Input
                            id="name"
                            name="name"
                            placeholder="Name"
                            autoCapitalize="sentences"
                            autoFocus />
                        <Button variant={'outline'}>
                            {state.status === 'in_progress' ?
                                <span className="animate-spin">
                                    <LoaderIcon />
                                </span> :
                                <Plus />
                            }
                            Add
                        </Button>
                        <Button className="size-10 -ml-3" variant={'outline'} onClick={() => setIsNew(false)}>
                            <X />
                        </Button>
                    </Form>
                }
            </DialogFooter>
        </>
    );
};