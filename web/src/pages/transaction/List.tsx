import React, { useState, useEffect, useRef } from "react";
import { ColumnDef, Row, Table } from "@tanstack/react-table";
import CommonTable from "../../components/react_table/TanstackTable";
import { Link } from "react-router-dom";
import { dateTimeConvert, ErrorAlert, SimpleAlert, SuccessAlert } from "../../config/common";
import Swal from "sweetalert2";
import { deleteTransaction, getTransactions } from "../../api/apiService";
import { useListQuery } from "../../hooks/useListQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { queryClient } from "../../utils/reactQuery";
import { checkPermission } from "../../utils/permissionUtils";

interface Transaction {
    id: string;
    amount: number;
    fuel_type: 'PETROL' | 'DIESEL' | 'CNG';
    created_at: Date | string;
    customer: {
        name: string;
    };

    admin: {
        name: string;
    };

    petrol_pump: {
        name: string;
    };
}


interface IndeterminateCheckboxProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'indeterminate'> {
    indeterminate?: boolean;
}

const IndeterminateCheckbox: React.FC<IndeterminateCheckboxProps> = ({
    indeterminate,
    className = '',
    ...rest
}) => {
    const ref = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!ref.current) return;

        if (typeof indeterminate === 'boolean') {
            ref.current.indeterminate = !rest.checked && indeterminate;
        }
    }, [indeterminate, rest.checked]);

    return (
        <input
            ref={ref}
            type="checkbox"
            className={`form-check-input ${className}`}
            {...rest}
        />
    );
};


const Transaction: React.FC = () => {

    // const [transactions, setTransactions] = useState<Transaction[]>([]);
    // const [totalEntries, setTotalEntries] = useState(0);
    // const [rowCount, setRowCount] = useState(0);
    const [filtering, setFiltering] = useState("");
    const [page, setPage] = useState(1);

    // Simulate API call
    const isSelectionRequired = false; // Set dynamically based on your condition
    // const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

    // const { items: transactionList, totalCount, currentRowCount } = { items: [], totalCount: 0, currentRowCount: 0 };

    // const fetchTransactionList = (page: number = 1) => { // Called by CommonTable component's onPageChange prop
    // wrapper function that returns ApiResponse directly
    const getTransactionsData = (params: any) => getTransactions(params).then(res => res.data);


    const { data: apiResponse, isLoading } = useListQuery<any, {
        items: any[];
        totalCount: number;
        currentRowCount: number;
    }>({
        key: "transactionList",
        apiFn: getTransactionsData,
        params: {
            page: page,
            skip: (page - 1) * 10,
            limit: 10,
            search: filtering,
        },
    });

    const transactions = apiResponse?.items || [];
    const totalEntries = apiResponse?.totalCount || 0;
    const rowCount = apiResponse?.currentRowCount || 0;

    const { mutate: deleteTransactionMutate, isPending: isDeleting } = useApiMutation(deleteTransaction, {
        successMessage: "Transaction removed successfully",
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["transactionList"] });
        },
    });


    const tableColumns: ColumnDef<Transaction>[] = [
        ...(isSelectionRequired ? [{
            id: 'select',
            header: ({ table }: { table: Table<Transaction> }) => (
                <IndeterminateCheckbox
                    {...{
                        checked: table.getIsAllRowsSelected(),
                        indeterminate: table.getIsSomeRowsSelected(),
                        onChange: table.getToggleAllRowsSelectedHandler(),
                    }}
                />
            ),
            cell: ({ row }: { row: Row<Transaction> }) => (
                <div className="px-1">
                    <IndeterminateCheckbox
                        {...{
                            checked: row.getIsSelected(),
                            disabled: !row.getCanSelect(),
                            indeterminate: row.getIsSomeSelected(),
                            onChange: row.getToggleSelectedHandler(),
                        }}
                    />
                </div>
            ),
        }] : []),
        {
            accessorKey: "id",
            header: "ID",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "customer.name",
            header: "Customer Name",
            cell: (info) => info.row.original?.customer?.name || "-",
        },
        {
            accessorKey: "admin.name",
            header: "Added By",
            cell: (info) => info.row.original?.admin?.name || "-",
        },
        {
            accessorKey: "amount",
            header: "Amount",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "fuel_type",
            header: "Fuel Type",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "fuel_quantity",
            header: "Fuel Quantity",
            cell: (info) => `${info.getValue()} Litres`,
        },
        {
            accessorKey: "created_at",
            header: "Transaction Date",
            cell: (info) => dateTimeConvert(info.getValue() as string, 'DD-MM-YYYY HH:mm A'),
        },
        {
            accessorKey: "actions",
            header: "Actions",
            enableSorting: false,
            cell: ({ row }) => (
                <div className="actions">

                    {/* {checkPermission('transactions', 'edit') && (
                        <Link to={`/transaction/edit/${btoa(row.original.id)}`} title="Edit" className='action-icon'>
                            <i className="mdi mdi-lead-pencil new-text-warning"></i>
                        </Link>
                    )} */}

                    {/* {checkPermission('transactions', 'view') && (
                        <Link to={`/transaction/view/${btoa(row.original.id)}`} title="View" className='action-icon'>
                            <i className="mdi mdi-eye new-text-info"></i>
                        </Link>
                    )} */}

                    {checkPermission('transactions', 'delete') && (
                        <button className="action-icon action-button" title="Delete" onClick={() => handleDelete(row.original.id)}>
                            <i className="mdi mdi-delete new-text-danger"></i>
                        </button>
                    )}
                </div>
            ),
        },
    ];

    const handleDelete = (transaction_id: string) => {
        Swal.fire({
            title: 'Delete Transaction',
            text: "Are you sure you want to delete this transaction?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                deleteTransactionMutate({ transaction_id })
            }
        })
    };

    // useEffect(() => {

    //     // if (selectedRowIds?.length > 0) {
    //     //     dispatch(setActionDisabled(false));
    //     // } else {
    //     //     dispatch(setActionDisabled(true));
    //     // }
    // }, [selectedRowIds]);

    // const handelActionButton = (type: string) => {

    //     console.log(selectedRowIds, 'selectedRowIds');

    //     // console.log(selectedRows, 'selectedRows');

    //     // dispatch(setActionDisabled(selectedRows?.length === 0));

    //     if (type === 'Active' || type === 'Inactive') {
    //         handleBlockUnblock(selectedRowIds.join(','), type === 'Active' ? 1 : 0)
    //     } else if (type === 'Delete') {
    //         handleDelete(selectedRowIds.join(','))
    //     } else {
    //         SimpleAlert('Please select an appropriate option');
    //     }
    // };

    return (
        <>
            <div className="content-page">
                <div className="content">
                    <div className="container-fluid">
                        <div className="row">
                            <div className="col-12">
                                <div className="page-title-box">
                                    <div className="page-title-right">
                                        <ol className="breadcrumb m-0">
                                            <li className="breadcrumb-item"><Link to='/dashboard'>Dashboard</Link></li>
                                            <li className="breadcrumb-item active">Transaction</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Transaction List</h4>

                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-body">
                                        <div className="table-responsive reactTables_wrapper p-1">

                                            {checkPermission('transactions', 'add') && (
                                                <Link to='/transaction/add' title="Add" className="btn btn-custom waves-effect waves-light mr-1">
                                                    Add
                                                </Link>
                                            )}

                                            {/* Table actions */}

                                            {/* {isSelectionRequired && !transactionState.isActionDisabled ? ( */}
                                            {/* <div className="d-flex mb-n4 mt-2">
                                                    <div className="col-sm-12 col-md-4">
                                                        <div className='col-sm-12 d-flex'>
                                                            <button type="button" className="btn action-btn new-btn-success waves-effect waves-light mr-1" title='Active' onClick={() => { handelActionButton('Active') }}>
                                                                Active
                                                            </button>

                                                            <button type="button" className="btn action-btn new-btn-info waves-effect waves-light mr-1" title='Inactive' onClick={() => { handelActionButton('Inactive') }}>
                                                                Inactive
                                                            </button>

                                                            <button type="button" className="btn action-btn new-btn-danger waves-effect waves-light" title='Delete' onClick={() => { handelActionButton('Delete') }}>
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div> */}
                                            {/* ) : null} */}

                                            <CommonTable
                                                columns={tableColumns}
                                                data={transactions}
                                                totalEntries={totalEntries}
                                                rowCount={rowCount}
                                                page={page}
                                                setPage={setPage}
                                                filtering={filtering}
                                                setFiltering={setFiltering}
                                                onRowSelectionChange={() => { }}
                                                isLoading={isLoading}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Transaction