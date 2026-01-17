import { useState, useEffect } from "react";
import { useReactTable, SortingState, getCoreRowModel, flexRender, getSortedRowModel, getFilteredRowModel, ColumnDef, } from "@tanstack/react-table";
import Pagination from "./Pagination"; // Import the Pagination component
import useDebounce from "../../hooks/useDebounce";


interface CommonTableProps<TData> {
    columns: ColumnDef<TData, any>[];
    data: TData[];
    totalEntries: number;
    rowCount: number;
    page: number; // ✅ new
    setPage: (page: number) => void; // ✅ new
    filtering: string;
    setFiltering: (filter: string) => void;
    onRowSelectionChange?: (selectedRowIds: string[]) => void;
    isLoading?: boolean;
}


const CommonTable = <TData,>({ columns, data, totalEntries, rowCount, page, setPage, filtering, setFiltering, onRowSelectionChange, isLoading }: CommonTableProps<TData>) => {
    // const [currentPage, setCurrentPage] = useState(1);
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});

    // Local state for the input
    const [localFilter, setLocalFilter] = useState(filtering);

    // Get a debounced value of the local filter
    const debouncedFilter = useDebounce(localFilter, 500);

    // Whenever the debounced value changes, update the parent's filter state
    useEffect(() => {
        setFiltering(debouncedFilter);
    }, [debouncedFilter, setFiltering]);

    // Notify parent when row selection changes
    useEffect(() => {
        if (onRowSelectionChange) {
            const selectedIds = Object.keys(rowSelection);
            onRowSelectionChange(selectedIds);
        }
    }, [rowSelection, onRowSelectionChange]);

    const handlePageChange = (page: number) => {
        setPage(page);
    };

    const table = useReactTable({
        columns,
        data,
        enableMultiRowSelection: true,
        getRowId: (originalRow) => (originalRow as any)._id, // Use unique row ID
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            sorting,
            rowSelection,
        },
        onSortingChange: setSorting,
        // Optionally, you can connect the table's global filter to localFilter:
        onGlobalFilterChange: setLocalFilter,
        manualPagination: true,
        manualFiltering: true,
    });

    // const table = useReactTable({
    //     data,
    //     columns,
    //     enableMultiRowSelection: true,
    //     onRowSelectionChange: setRowSelection,
    //     getCoreRowModel: getCoreRowModel(),
    //     getSortedRowModel: getSortedRowModel(),
    //     getFilteredRowModel: getFilteredRowModel(),
    //     state: {
    //         sorting,
    //         rowSelection,
    //     },
    //     onSortingChange: setSorting,
    //     onGlobalFilterChange: setFiltering,
    //     manualPagination: true,
    //     manualFilters: true,
    //     rowCount,
    // });

    // const handlePageChange = (page: number) => {
    //     setCurrentPage(page);
    // };

    return (
        <>
            {/* Table actions */}
            <div className="d-flex mb-2">

                <div className="col-sm-12 col-md-12">
                    <div className="reactTables_filter">
                        <label>Search: <input className="form-control form-control-sm" type="text" value={localFilter} onChange={(e) => setLocalFilter(e.target.value)} placeholder="Search" />
                        </label>
                    </div>
                </div>
            </div>
            <div className='reactTable w-100 mb-2'>
                <div className="col-sm-12">
                    <table className="table table-bordered mb-0 default">
                        <thead className='text-center'>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id} className="bg-gray-100">
                                    {headerGroup.headers.map((header) => (
                                        <th className={`sorting ${header.column.getIsSorted() ? "sorted" : ""}`} key={header.id} onClick={header.column.getToggleSortingHandler()} style={{ cursor: "pointer" }}>
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                            {(() => {
                                                const sorted = header.column.getIsSorted();
                                                if (sorted === "asc") return " 🔼";
                                                if (sorted === "desc") return " 🔽";
                                                return " ";
                                            })()}
                                        </th>

                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={columns.length} className="text-center">Loading...</td></tr>
                            ) : data?.length > 0 ? (
                                table.getRowModel().rows.map((row) => (
                                    <tr key={row.id} className="border">
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="p-2 border align-middle text-center">
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={columns.length} className="fw-bold no-data text-center">
                                        No data found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>


            {/* Pagination Component */}
            <Pagination
                page={page}
                rowCount={rowCount}
                totalEntries={totalEntries}
                onPageChange={handlePageChange}
            />
        </>

    );
};

export default CommonTable;
