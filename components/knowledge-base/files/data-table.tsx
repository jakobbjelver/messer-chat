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
    TableRow,
} from "@/components/ui/table"
import { Info } from "lucide-react"
import { Dispatch, SetStateAction } from "react"

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    setRowSelection: Dispatch<SetStateAction<RowSelectionState>>
    rowSelection: RowSelectionState
}

export function DataTable<TData, TValue>({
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

    return (
        <div className="max-h-full overflow-auto">
            <Table>
                <TableBody>
                    {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            row && <TableRow
                                key={row.id}
                                data-state={row.getIsSelected() && "selected"}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="h-[340px] !bg-background text-center items-center justify-center flex flex-row gap-3 w-full">
                                <Info />
                                No files found yet
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
