"use client"

import { KnowledgeBase } from "@/lib/db/schema"
import { ColumnDef } from "@tanstack/react-table"
import { Book, ChevronRight, FolderClosedIcon } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"

export const columns: ColumnDef<KnowledgeBase>[] = [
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
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => {
            const name = row.getValue("name") as string[]

            return <span className="flex flex-row gap-3 items-center justify-start group-hover:underline underline-offset-2 cursor-pointer text-left">
                <FolderClosedIcon size={16} />
                <p className="truncate md:max-w-56 max-w-20">{name}</p>
                <ChevronRight size={20} className="mr-4" />
            </span>
        },
    },
    /*
    {
        accessorKey: "filePaths",
        header: "Files",
        cell: ({ row }) => {
            const files = row.getValue("filePaths") as string[] | null

            return (
                <p className="font-medium text-nowrap">
                    {(files ? files.length : 0) + ' files'}
                </p>
            )
        },
    },
    **/
]
