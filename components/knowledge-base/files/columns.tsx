"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ChevronRight, DownloadCloud, File } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import prettyBytes from 'pretty-bytes';
import { ListBlobResultBlob } from "@vercel/blob"
import { format } from "date-fns";
import { parseFileName } from "@/lib/utils";

export const columns: ColumnDef<ListBlobResultBlob>[] = [
    {
        id: "select",
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                className="size-5 mt-1"
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "pathname",
        header: "Name",
        cell: ({ row }) => {
            const pathname = row.getValue("pathname") as string
            const name = parseFileName(pathname)

            return (
                <span className="flex flex-row gap-3 items-center">
                    <File size={16} />
                    <p className="truncate md:max-w-40 max-w-16">{name}</p>
                </span>
            )
        },
    },
    {
        accessorKey: "size",
        header: "Size",
        cell: ({ row }) => {
            const size = row.original.size || 0

            return <div className="flex flex-row gap-3 items-center justify-end text-nowrap">
                {prettyBytes(size)}
            </div>
        },
    },
    /** 
    {
        accessorKey: "uploadedAt",
        header: "Uploaded",
        cell: ({ row }) => {

            const date = row.original.uploadedAt || new Date()

            return <div className="flex flex-row gap-3 items-center justify-end">
                {format(date, "MM/dd")}
            </div>
        },
    },
    */
]
