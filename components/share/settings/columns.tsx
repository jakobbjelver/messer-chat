"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ChevronRight, DownloadCloud, File, LinkIcon, MessagesSquare, PenBox } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import prettyBytes from 'pretty-bytes';
import { ListBlobResultBlob } from "@vercel/blob"
import { format, formatDistanceToNow } from "date-fns";
import { getShareUrl, parseFileName } from "@/lib/utils";
import { Chat, Share } from "@/lib/db/schema";
import Link from "next/link";

export type ShareChat = {
    share: Share,
    chat: Chat
}

export const columns: ColumnDef<ShareChat>[] = [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                className="size-5 mt-1"
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
            />
        ),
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
        accessorKey: "title",
        header: "Link",
        cell: ({ row }) => {
            const title = row.original.chat.title || 0

            const shareUrl = getShareUrl(row.original.share.id)

            return (
                <span className="flex flex-row gap-3 items-center hover:underline underline-offset-2">
                    <LinkIcon size={16} />
                    <Link href={shareUrl} target="_blank" className="md:max-w-sm max-w-32">
                        <p className="truncate">{title}</p>
                    </Link>
                </span>
            )
        },
    },
    {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) => {
            const updatedAt = row.original.share.updatedAt || 0

            return <div className="flex flex-row gap-3 items-center justify-start text-nowrap">
                {format(updatedAt, 'dd LLLL, yyyy')}.
            </div>
        },
    },
]
