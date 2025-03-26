"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ChevronRight, DownloadCloud, File, FileTextIcon } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import prettyBytes from 'pretty-bytes';
import { ListBlobResultBlob } from "@vercel/blob"
import { format } from "date-fns";
import { parseFileName } from "@/lib/utils";

export const columns: ColumnDef<ListBlobResultBlob>[] = [
    {
        id: "select",
        size: 50,
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                className="size-5"
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <div className="relative size-5">
                {/* Checkbox creates layout shifts if not absolute **/}
                <Checkbox
                    checked={row.getIsSelected()}
                    className="size-5 absolute -translate-y-1/2 top-1/2"
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            </div>
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "pathname",
        header: "Name",
        cell: ({ row }) => {
            const pathname = row.original.pathname
            const name = parseFileName(pathname)

            const type = pathname.split('.').at(-1)

            return (<span className="flex flex-row gap-3 items-center">
                {type === 'txt' ? <FileTextIcon size={16}/> : <File size={16} />}
                <p className="truncate md:w-56 w-12">{name}</p>
            </span>)
        },
    },
    {
        accessorKey: "size",
        header: () => <div className="text-right">Size</div>,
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
