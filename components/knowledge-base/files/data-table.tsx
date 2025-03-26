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
import { Copy, DownloadCloud, ExternalLink, Info } from "lucide-react"
import { Dispatch, SetStateAction } from "react"
import Link from "next/link"
import { ListBlobResult, ListBlobResultBlob } from "@vercel/blob"
import { parseFileName } from "@/lib/utils"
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
interface DataTableProps<TData extends ListBlobResultBlob, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    setRowSelection: Dispatch<SetStateAction<RowSelectionState>>
    rowSelection: RowSelectionState
}

export function DataTable<TData extends ListBlobResultBlob, TValue>({
    columns,
    data,
    setRowSelection,
    rowSelection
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
        <div className="max-h-full overflow-auto py-4">
            <Table>
                {table.getRowModel().rows?.length > 0 &&
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id}>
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
                    </TableHeader>}
                <TableBody>
                    {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            row && <TableRow
                                key={row.original.url}
                                data-state={row.getIsSelected() && "selected"}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                                <TableCell className="w-24">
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
                                                    await copyToClipboard(row.original.url);
                                                    toast.success('Copied to clipboard!');
                                                }}
                                            >
                                                <Copy />
                                                Copy URL
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem asChild className="cursor-pointer">
                                                <Link href={row.original.url} target="_blank">
                                                    <ExternalLink />
                                                    Open
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem asChild className="cursor-pointer">
                                                <Link href={row.original.downloadUrl} download={parseFileName(row.original.pathname)}>
                                                    <DownloadCloud />
                                                    Download
                                                </Link>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="h-[340px] !bg-background text-center items-center justify-center flex flex-row gap-3 w-full">
                                <Info />
                                No files created yet
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
