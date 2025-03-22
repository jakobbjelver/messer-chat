"use client";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useServerAction } from "@/hooks/use-server-action";
import { cn, deleteCustomReferenceStyleFile, uploadCustomReferenceStyleFile } from "@/lib/utils";
import { CustomReferenceStyleFile, SettingsAcademia, SettingsReferenceStyles, UISettings } from "@/types";
import { isEqual } from "lodash";
import { ExternalLinkIcon, FileTextIcon, ReplaceIcon, TrashIcon, UploadIcon } from "lucide-react";
import { ChangeEvent, useCallback, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { useUnmount, useWindowSize } from 'usehooks-ts'
import { Button } from "../ui/button";
import prettyBytes from "pretty-bytes";
import Link from "next/link";
import { LoadingButton } from "../ui/loading-button";
import { Switch } from "../ui/switch";
import { LoaderIcon } from "../icons";

export const AcademiaSettings = ({
    academiaSettings,
    onSave
}: {
    academiaSettings: SettingsAcademia | null | undefined,
    onSave: (updatedSettings: Partial<UISettings>) => Promise<void>
}) => {

    const [style, setStyle] = useState<SettingsReferenceStyles>(academiaSettings?.referenceStyle?.value || SettingsReferenceStyles.DEFAULT)
    const [customFile, setCustomFile] = useState<CustomReferenceStyleFile | undefined>(academiaSettings?.referenceStyle?.custom)
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { width: windowWidth } = useWindowSize();

    const isMobile = windowWidth < 768

    useUnmount(() => {

        if (isUploading || isDeleting) return

        const oldAcademia = {
            referenceStyle: {
                value: academiaSettings?.referenceStyle?.value !== SettingsReferenceStyles.DEFAULT ? academiaSettings?.referenceStyle?.value : undefined,
                custom: academiaSettings?.referenceStyle?.custom
            },
        } as SettingsAcademia

        const newAcademia = {
            referenceStyle: {
                value: style !== SettingsReferenceStyles.DEFAULT ? style : undefined,
                custom: customFile
            },
        } as SettingsAcademia

        // Never changed or has not changed since last
        // Should not save if Default (default) is selected as it will be that by default
        if (isEqual(newAcademia, oldAcademia)) return

        onSave({
            academia: {
                referenceStyle: {
                    value: style,
                    custom: customFile
                }
            }
        })
    })

    const {
        execute: uploadFile,
        pending: isUploading,
    } = useServerAction(uploadCustomReferenceStyleFile);

    const {
        execute: deleteFile,
        pending: isDeleting,
    } = useServerAction(deleteCustomReferenceStyleFile);

    const handleDeleteFile = async () => {

        if (!customFile?.knowledgeBaseId || !customFile?.url) return

        const deleteFilePromise = deleteFile(customFile?.knowledgeBaseId, customFile?.url)

        toast.promise(deleteFilePromise, {
            loading: 'Deleting file...',
            success: () => {
                setCustomFile(undefined)
                setStyle(academiaSettings?.referenceStyle?.value || SettingsReferenceStyles.DEFAULT)
                return 'File deleted'
            },
            error: 'Failed to delete file',
        });
    }

    const handleUploadFile = async (file: File) => {

        if (customFile && customFile?.knowledgeBaseId && customFile?.url) {
            // Replace case
            // Use without loading state to not confuse user (that they are deleting also)
            await deleteCustomReferenceStyleFile(customFile?.knowledgeBaseId, customFile?.url, false) // Do not delete existing knowledge base
        }

        const uploadFilePromise = uploadFile(file, customFile?.knowledgeBaseId)

        customFile && setCustomFile({
            name: file.name,
            lastModifiedAt: file.lastModified,
            size: file.size
        })

        toast.promise(uploadFilePromise, {
            loading: 'Uploading file...',
            success: async (uploadedFilePromise) => {

                const newCustomFile = (await uploadedFilePromise) || {}

                if (!newCustomFile) return 'Something went wrong'

                setCustomFile(newCustomFile)
                setStyle(SettingsReferenceStyles.CUSTOM)

                return 'File uploaded';
            },
            error: () => {
                setCustomFile(undefined)
                return 'Failed to upload file'
            },
        });
    }

    const handleFileInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = Array.from(event.target.files || [])[0];
        await handleUploadFile(file)
    }

    const onDrop = async (files: File[]) => {
        await handleUploadFile(files[0])
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: false,
    });

    return (
        <div className="space-y-4 px-1">
            <div className="flex flex-col w-full justify-center items-end gap-2">
                <p className="w-full text-left text-lg">Reference style</p>
                <div className="w-full justify-between items-end text-start flex-col flex text-muted-foreground text-pretty">
                    Used when referencing to web searches and knowledge bases
                    <Select
                        value={style}
                        onValueChange={(value) => setStyle(value as SettingsReferenceStyles)}
                    >
                        <SelectTrigger className="mt-1 w-[120px]">
                            <SelectValue className="!text-foreground" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Style</SelectLabel>
                                <SelectItem value={SettingsReferenceStyles.DEFAULT}>Default</SelectItem>
                                <SelectItem value={SettingsReferenceStyles.MLA}>MLA</SelectItem>
                                <SelectItem value={SettingsReferenceStyles.APA}>APA</SelectItem>
                                <SelectItem value={SettingsReferenceStyles.IEEE}>IEEE</SelectItem>
                                <SelectItem value={SettingsReferenceStyles.HARVARD}>Harvard</SelectItem>
                                <SelectItem value={SettingsReferenceStyles.CUSTOM} disabled={!customFile}>Custom</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="flex flex-col gap-3 w-full justify-center items-center text-left">
                <div className="flex flex-row justify-between w-full items-center">
                    <span className="flex flex-col gap-2">
                        <p className="w-full text-lg">Custom</p>
                        <p className="w-full text-muted-foreground text-pretty">Upload your own referencing style</p>
                    </span>
                    <Switch
                        disabled={!customFile}
                        checked={style == SettingsReferenceStyles.CUSTOM}
                        onCheckedChange={(value) => setStyle(value ? SettingsReferenceStyles.CUSTOM : academiaSettings?.referenceStyle?.value && academiaSettings?.referenceStyle?.value !== SettingsReferenceStyles.CUSTOM ? academiaSettings?.referenceStyle?.value : SettingsReferenceStyles.DEFAULT)}
                    />
                </div>
                <div
                    {...getRootProps()}
                    onClick={() => {
                        fileInputRef.current?.click();
                    }}
                    className={
                        cn("relative mt-1 min-h-16 rounded-lg w-full h-fit gap-2 flex flex-row items-center justify-center cursor-pointer hover:bg-card hover:border-solid",
                            !isUploading && (isDragActive ? 'border border-solid border-foreground/75' : 'border border-dashed border-muted'),
                            !isDragActive && customFile && 'border-0'
                        )}>
                    {isUploading ? (
                        <div className="absolute flex left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                            <span className='animate-spin'>
                                <LoaderIcon size={20} />
                            </span>
                        </div>
                    ) : customFile && !isDragActive ?
                        <div className={cn("relative h-16 w-full bg-card rounded-md border border-muted inline-flex items-center justify-between gap-5 px-5",
                            style !== SettingsReferenceStyles.CUSTOM && 'opacity-50'
                        )}>
                            <span className="inline-flex gap-5 items-center">
                                <FileTextIcon size={18} />
                                <span className="md:w-44 w-24">
                                    <p className="truncate">{customFile.name || 'Unknown'}</p>
                                </span>
                            </span>
                            <span className="inline-flex gap-5 items-center">
                                <p className="text-xs font-mono text-nowrap">{customFile.size ? prettyBytes(customFile.size) : '-'}</p>
                                <p className="text-xs text-muted-foreground">{customFile.lastModifiedAt ? new Date(customFile.lastModifiedAt).toDateString() : '-'}</p>
                            </span>
                        </div>
                        : (
                            <span className="flex flex-col items-center justify-center h-40">
                                <UploadIcon size={32} className="mb-4 md:block hidden" />
                                <span className="md:inline-flex hidden items-center gap-2">
                                    <p>Drag and Drop</p>
                                    <p className="text-sm text-muted-foreground">or</p>
                                    <p className="underline underline-offset-2">Browse</p>
                                </span>
                                <Button variant={'secondary'} className="md:hidden" size={'lg'}>
                                    <UploadIcon size={16} />
                                    Upload
                                </Button>
                                <p className="text-xs text-muted-foreground mt-4">Supported file types: PDF</p>
                            </span>
                        )}
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="absolute cursor-pointer size-0 opacity-0"
                        onChange={handleFileInputChange}
                        tabIndex={-1} />
                    <input {...getInputProps()} type='hidden' />

                </div>
                {customFile && !isDragActive &&
                    <div className="w-full flex flex-row items-center justify-end gap-3 mt-2">
                        <Link href={customFile.url && !isUploading && !isDeleting ? customFile.url : ''}>
                            <Button
                                disabled={isDeleting || isUploading}
                                variant={'outline'}
                                size={isMobile ? 'sm' : 'default'}>
                                <ExternalLinkIcon />
                                Open
                            </Button>
                        </Link>
                        <Button
                            disabled={isDeleting || isUploading}
                            variant={'outline'}
                            size={isMobile ? 'sm' : 'default'}
                            onClick={() => {
                                fileInputRef.current?.click();
                            }}>
                            <ReplaceIcon />
                            Replace
                        </Button>
                        <LoadingButton
                            disabled={isDeleting || isUploading}
                            loading={isDeleting}
                            variant={'destructive'}
                            size={isMobile ? 'sm' : 'default'}
                            onClick={handleDeleteFile}>
                            <TrashIcon />
                            Delete
                        </LoadingButton>
                    </div>}
            </div>
        </div>
    );
};