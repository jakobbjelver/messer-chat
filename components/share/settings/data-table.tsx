"use client"

import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    RowSelectionState,
    useReactTable,
} from "@tanstack/react-table"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Copy, DownloadCloud, ExternalLink, Info, TrashIcon } from "lucide-react"
import { Dispatch, SetStateAction } from "react"
import Link from "next/link"
import { ListBlobResult, ListBlobResultBlob } from "@vercel/blob"
import { getChatUrl, getShareUrl, parseFileName } from "@/lib/utils"
import { MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { useCopyToClipboard } from "usehooks-ts"
import { ShareChat } from "./columns"
interface DataTableProps<TData extends ShareChat, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    setRowSelection: Dispatch<SetStateAction<RowSelectionState>>
    rowSelection: RowSelectionState
    onDelete: (shareIds?: string[]) => Promise<void>; // Modified to accept optional string array
}

export function DataTable<TData extends ShareChat, TValue>({
    columns,
    data,
    setRowSelection,
    rowSelection,
    onDelete
}: DataTableProps<TData, TValue>) {

    const table = useReactTable({
        data,
        columns,
        // @ts-ignore
        getRowId: row => row.pathname, // use the row's pathname from the database as the row id
        getCoreRowModel: getCoreRowModel(),
        onRowSelectionChange: setRowSelection,
        state: {
            rowSelection,
        },

    })

    const [_, copyToClipboard] = useCopyToClipboard();

    return (
        <div className="overflow-auto max-h-80 pt-3">
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                return (
                                    <TableHead key={header.id} className="text-md">
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </TableHead>
                                )
                            })}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            row && <TableRow
                                key={row.original.share.id}
                                data-state={row.getIsSelected() && "selected"}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                className="cursor-pointer"
                                                onClick={async () => {
                                                    const shareUrl = getShareUrl(row.original.share.id)
                                                    await copyToClipboard(shareUrl);
                                                    toast.success('Share link copied');
                                                }}
                                            >
                                                <Copy />
                                                Copy share link
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem asChild className="cursor-pointer">
                                                <Link href={getChatUrl(row.original.chat.id)} target="_blank">
                                                    <ExternalLink />
                                                    Open chat
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild className="cursor-pointer">
                                                <Link href={getChatUrl(row.original.chat.id) + '#share'} target="_blank">
                                                    <ExternalLink />
                                                    Update link
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                className="cursor-pointer text-destructive focus:bg-destructive/15 focus:text-destructive dark:text-red-500"
                                                onSelect={() => onDelete([row.original.share.id])}
                                            >
                                                <TrashIcon />
                                                <span>Delete</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="!bg-background text-center items-center justify-center flex flex-row gap-3 w-full">
                                <Info />
                                No chats shared yet
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
