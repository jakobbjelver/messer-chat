"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/utils";
import {
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { AlertCircle, ChevronLeft, LoaderIcon, Trash, UploadCloud } from "lucide-react";
import { Button } from "../../ui/button";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { KnowledgeBase as KnowledgeBaseType } from "@/lib/db/schema";
import { ChangeEvent, Key, useCallback, useRef, useState } from "react";
import { Skeleton } from "../../ui/skeleton";
import { RowSelectionState } from "@tanstack/react-table";
import { ListBlobResultBlob } from "@vercel/blob";
import prettyBytes from 'pretty-bytes';
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";

export const FilesContent = ({
    knowledgeBase,
    onGoBack
}: {
    knowledgeBase: KnowledgeBaseType,
    onGoBack: () => void
}) => {
    const {
        data: files,
        mutate,
        isLoading,
        error,
    } = useSWR<
        Array<ListBlobResultBlob>
    >(`/api/knowledge-bases/files/list?knowledgeBaseId=${knowledgeBase.id}`, fetcher, {
        revalidateOnFocus: false,
        fallbackData: [],
    });

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadQueue, setUploadQueue] = useState<Array<File>>([]);
    const [isDeleting, setDeleting] = useState<boolean>(false);
    const [uploadedFileCount, setUploadedFileCount] = useState<number>(0);

    const isUploading = !!uploadQueue.length

    const canDelete = !!Object.keys(rowSelection).length

    const totalSize = files?.reduce((accumulator, currentObject) => {
        return accumulator + currentObject.size;
    }, 0);

    const uploadFile = async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        return new Promise<ListBlobResultBlob | undefined>((resolve, reject) => {
            const xhr = new XMLHttpRequest();

            xhr.open('POST', `/api/knowledge-bases/files/upload?knowledgeBaseId=${knowledgeBase.id}`, true);

            // Update progress
            xhr.upload.onprogress = (event) => {
                // You can add a more granular progress here if needed
                // For now, we'll just track the number of files uploaded
            };

            xhr.onload = async () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    const response = await xhr.responseText;
                    setUploadedFileCount((prev) => prev + 1);
                    resolve(JSON.parse(response) as ListBlobResultBlob);
                } else {
                    const { error } = JSON.parse(xhr.responseText);
                    toast.error(error);
                    reject(new Error(error));
                }
            };

            xhr.onerror = () => {
                toast.error('Failed to upload file, please try again!');
                reject(new Error('Upload failed'));
            };

            xhr.send(formData);
        });
    };

    const deleteFiles = async () => {
        try {
            setDeleting(true)

            const filesToDelete = files?.filter(obj => rowSelection[obj.pathname]);
            const fileUrls = filesToDelete?.map(file => file.url) || []

            const apiUrl = `/api/knowledge-bases/files/delete?fileUrls=${encodeURIComponent(JSON.stringify(fileUrls))}&knowledgeBaseId=${knowledgeBase.id}`;

            const response = await fetch(apiUrl, {
                method: 'DELETE',
            });

            if (response.ok) {
                mutate((currentAttachments) => {
                    currentAttachments = currentAttachments || []

                    const remainingFiles = currentAttachments.filter(current =>
                        filesToDelete?.some(deleted => deleted.pathname === current.pathname)
                    );

                    return remainingFiles
                });

            } else {
                const { error } = await response.json();
                toast.error(error);
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to delete file, please try again!');
        } finally {
            setDeleting(false)
            setRowSelection({})
        }
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || []);

        setUploadQueue(files);
        setUploadedFileCount(0); // Reset progress after upload

        try {
            const uploadPromises = files.map((file) => uploadFile(file));
            const uploadedAttachments = await Promise.all(uploadPromises);
            const successfullyUploadedAttachments = uploadedAttachments.filter(
                (attachment) => attachment !== undefined,
            );

            mutate((currentAttachments) => {
                currentAttachments = currentAttachments || []

                return [
                    ...currentAttachments,
                    ...successfullyUploadedAttachments,
                ]
            });
        } catch (error) {
            console.error('Error uploading files!', error);
        } finally {
            setUploadQueue([]);
            setUploadedFileCount(0); // Reset progress after upload
        }
    }


    const onDrop = async (acceptedFiles: File[]) => {
        setUploadQueue(acceptedFiles);
        setUploadedFileCount(0); // Reset progress before starting upload

        try {
            const uploadPromises = acceptedFiles.map((file) => uploadFile(file));
            const uploadedAttachments = await Promise.all(uploadPromises);
            const successfullyUploadedAttachments = uploadedAttachments.filter(
                (attachment) => attachment !== undefined,
            );

            mutate((currentAttachments) => {
                currentAttachments = currentAttachments || []

                return [
                    ...currentAttachments,
                    ...successfullyUploadedAttachments,
                ]
            });
        } catch (error) {
            console.error('Error uploading files!', error);
        } finally {
            setUploadQueue([]);
            setUploadedFileCount(0); // Reset progress after upload
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: true,
    });

    error && console.error("Failed to get knowledge base files: ", error)

    const progress = isUploading ? (uploadedFileCount / uploadQueue.length) * 100 : 0;

    return (
        <>
            <DialogHeader className="relative pb-3">
                <DialogTitle className="flex flex-row items-center gap-2">
                    <span className="w-fit max-w-[250px] inline-block truncate">
                        {knowledgeBase.name}
                    </span>
                    {!isLoading &&
                        <>
                            •
                            <span className="text-sm font-light font-mono">
                                {totalSize ? prettyBytes(totalSize) : 'Empty'}
                            </span>
                        </>}
                </DialogTitle>
                {isUploading && <div className="flex flex-row gap-3 items-center w-full absolute -bottom-2">
                    <Progress value={progress} className="h-1" />
                    <p className="text-xs text-nowrap">{uploadedFileCount} / {uploadQueue.length}</p>
                </div>}
            </DialogHeader>
            <div
                {...getRootProps()}
                className="h-[400px] relative">
                <div className='absolute h-6 bg-gradient-to-b top-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
                {isDragActive &&
                    <span className="flex flex-col gap-3 bottom-0 rounded-md border border-ring border-dashed items-center h-full justify-center w-full absolute bg-muted z-20">
                        <UploadCloud size={40} />
                        <p className="text-xl font-semibold">Drop files to upload</p>
                    </span>}
                {isLoading ? (
                    <div className="space-y-5 mt-4">
                        {Array.from({ length: 5 }, (_: any, i: Key | null | undefined) => (
                            <Skeleton key={i} className="w-full h-8 rounded-md" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="flex text-sm flex-row gap-3 bottom-0 items-center h-full justify-center w-full absolute z-10">
                        <AlertCircle className="text-destructive" />
                        Failed to get files
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        setRowSelection={setRowSelection}
                        rowSelection={rowSelection}
                        data={files || []} />
                )}
                <div className='absolute h-6 bg-gradient-to-t bottom-0 from-background self-center to-transparent z-10 w-full md:max-w-3xl max-w-full' />
            </div>
            <DialogFooter className="h-12 z-20 items-end">
                <div className="flex flex-row items-center justify-between w-full">
                    <Button variant={'secondary'} onClick={onGoBack}>
                        <ChevronLeft />
                        Back
                    </Button>
                    <div className="md:space-x-4 space-x-2">
                        <Button
                            disabled={isLoading || isUploading}
                            variant={'secondary'}
                            onClick={(event) => {
                                event.preventDefault();
                                fileInputRef.current?.click();
                            }}>
                            {isUploading ?
                                <span className="animate-spin">
                                    <LoaderIcon />
                                </span> :
                                <UploadCloud />
                            }
                            Upload
                        </Button>
                        <Button disabled={isLoading || !canDelete || isUploading} variant={'destructive'} onClick={deleteFiles}>
                            {isDeleting ?
                                <span className="animate-spin">
                                    <LoaderIcon />
                                </span> :
                                <Trash />
                            }
                            Delete
                        </Button>
                    </div>
                </div>
            </DialogFooter>
            <input
                type="file"
                className="absolute size-0.5 opacity-0 pointer-events-none"
                ref={fileInputRef}
                multiple
                onChange={handleFileChange}
                tabIndex={-1} />
            <input {...getInputProps()} type='hidden' />

        </>

    );
};