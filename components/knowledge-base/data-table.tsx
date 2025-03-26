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
import { Copy, Info, Trash, MoreHorizontal } from "lucide-react"
import { Dispatch, SetStateAction, useState } from "react"
import { KnowledgeBase as KnowledgeBaseType } from "@/lib/db/schema"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useCopyToClipboard } from "usehooks-ts"
import { toast } from "sonner"

// Assuming KnowledgeBaseType and ColumnDef are defined somewhere in your code

interface DataTableProps<TData extends KnowledgeBaseType, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    onSelect: (knowledgeBase: KnowledgeBaseType) => void;
    onDelete: (knowledgeBaseId: string) => void;
    inUseIds: string[]
    setInUseIds: Dispatch<SetStateAction<string[]>>
}

// Define the DataTable function with generic parameters
export function DataTable<TData extends KnowledgeBaseType, TValue>({
    columns,
    data,
    onSelect,
    onDelete,
    inUseIds,
    setInUseIds,
}: DataTableProps<TData, TValue>) {


    const initialRowSelection: Record<string, boolean> | undefined = inUseIds?.reduce((acc, id) => {
        acc[id] = true; // Set the ID as selected
        return acc;
    }, {} as Record<string, boolean>);



    const [rowSelection, setRowSelectionState] = useState<RowSelectionState>(initialRowSelection || {});

    // Custom setRowSelection function
    const setRowSelection = (updater: RowSelectionState | ((prev: RowSelectionState) => RowSelectionState)) => {

        let newState: RowSelectionState = {}

        setRowSelectionState((prev) => {
            newState = typeof updater === 'function' ? updater(prev) : updater;
            return newState;
        });

        setInUseIds(Object.keys(newState))

    };

    const table = useReactTable({
        data,
        columns,
        // @ts-ignore
        getRowId: row => row.id, // use the row's id from the database as the row id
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
                                key={row.id}
                                data-state={row.getIsSelected() && "selected"}
                                className="cursor-pointer group"
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell
                                        key={cell.id}
                                        onClick={() => !cell.column.getIsFirstColumn() && onSelect(row.original)} // First column is checkbox
                                    >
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
                                                    await copyToClipboard(row.original.id);
                                                    toast.success('Copied to clipboard!');
                                                }}
                                            >
                                                <Copy />
                                                Copy ID
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => onDelete(row.original.id)} className="!text-destructive cursor-pointer">
                                                <Trash />
                                                Delete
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
                                No knowledge bases created yet
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
