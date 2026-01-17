import React, { useState, useEffect, useRef } from "react";
import { ColumnDef, Row, Table } from "@tanstack/react-table";
import CommonTable from "../../components/react_table/TanstackTable";
import { Link } from "react-router-dom";
import { dateTimeConvert, ErrorAlert, SimpleAlert, SuccessAlert } from "../../config/common";
import Swal from "sweetalert2";
import { blockUnblockCustomer, deleteCustomer, getCustomers } from "../../api/apiService";
import { useListQuery } from "../../hooks/useListQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { queryClient } from "../../utils/reactQuery";
import { checkPermission } from "../../utils/permissionUtils";

interface Customer {
    id: string;
    name: string;
    email: string,
    profile_image: string,
    is_active: boolean;  // ✅ Add this property
    phone: string;
    status: number;
    created_at: Date;
    updated_at: Date;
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


const Customer: React.FC = () => {

    // const [customers, setCustomers] = useState<Customer[]>([]);
    // const [totalEntries, setTotalEntries] = useState(0);
    // const [rowCount, setRowCount] = useState(0);
    const [filtering, setFiltering] = useState("");
    const [page, setPage] = useState(1);

    // Simulate API call
    const isSelectionRequired = false; // Set dynamically based on your condition
    // const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

    // const { items: customerList, totalCount, currentRowCount } = { items: [], totalCount: 0, currentRowCount: 0 };

    // const fetchCustomerList = (page: number = 1) => { // Called by CommonTable component's onPageChange prop
    // wrapper function that returns ApiResponse directly
    const getCustomersData = (params: any) => getCustomers(params).then(res => res.data);


    const { data: apiResponse, isLoading } = useListQuery<any, {
        items: any[];
        totalCount: number;
        currentRowCount: number;
    }>({
        key: "customerList",
        apiFn: getCustomersData,
        params: {
            page: page,
            skip: (page - 1) * 10,
            limit: 10,
            search: filtering,
        },
    });

    const customers = apiResponse?.items || [];
    const totalEntries = apiResponse?.totalCount || 0;
    const rowCount = apiResponse?.currentRowCount || 0;

    const { mutate: blockUnblockCustomerMutate, isPending: isBlocking } = useApiMutation(blockUnblockCustomer, {
        successMessage: "Status updated successfully",
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["customerList"] });
        },
    });

    const { mutate: deleteCustomerMutate, isPending: isDeleting } = useApiMutation(deleteCustomer, {
        successMessage: "Customer updated successfully",
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["customerList"] });
        },
    });


    const tableColumns: ColumnDef<Customer>[] = [
        ...(isSelectionRequired ? [{
            id: 'select',
            header: ({ table }: { table: Table<Customer> }) => (
                <IndeterminateCheckbox
                    {...{
                        checked: table.getIsAllRowsSelected(),
                        indeterminate: table.getIsSomeRowsSelected(),
                        onChange: table.getToggleAllRowsSelectedHandler(),
                    }}
                />
            ),
            cell: ({ row }: { row: Row<Customer> }) => (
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
            accessorKey: "profile_image",
            header: "Pofile Image",
            cell: ({ row }) => (
                <img src={row.original.profile_image} className="rounded-circle img-thumbnail avatar-md" alt="profile" />
            ),
            id: 'profile_image',
            enableSorting: false,
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "email",
            header: "Email",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "full_phone",
            header: "Phone",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "is_active",
            header: "Status",
            cell: ({ row }) => {
                const hasEditPermission = checkPermission("customers", "edit");

                return row.original.is_active === false ? (
                    <button
                        className="badge new-bg-danger font-14 new-badge border-0"
                        onClick={() => hasEditPermission && handleBlockUnblock(row.original.id, true)}
                        disabled={!hasEditPermission}
                        style={{ cursor: hasEditPermission ? "pointer" : "not-allowed", opacity: hasEditPermission ? 1 : 0.6 }}
                    >
                        Inactive
                    </button>
                ) : (
                    <button
                        className="badge new-bg-success font-14 new-badge border-0"
                        onClick={() => hasEditPermission && handleBlockUnblock(row.original.id, false)}
                        disabled={!hasEditPermission}
                        style={{ cursor: hasEditPermission ? "pointer" : "not-allowed", opacity: hasEditPermission ? 1 : 0.6 }}
                    >
                        Active
                    </button>
                );
            }
        },
        {
            accessorKey: "created_at",
            header: "Created At",
            cell: (info) => dateTimeConvert(info.getValue() as string, 'DD-MM-YYYY HH:mm A'),
        },
        {
            accessorKey: "actions",
            header: "Actions",
            enableSorting: false,
            cell: ({ row }) => (
                <div className="actions">
                    {checkPermission('customers', 'edit') && (
                        <Link to={`/customer/edit/${btoa(row.original.id)}`} title="Edit" className='action-icon'>
                            <i className="mdi mdi-lead-pencil new-text-warning"></i>
                        </Link>
                    )}

                    {checkPermission('customers', 'view') && (
                        <Link to={`/customer/view/${btoa(row.original.id)}`} title="View" className='action-icon'>
                            <i className="mdi mdi-eye new-text-info"></i>
                        </Link>
                    )}

                    {checkPermission('customers', 'delete') && (
                        <button className="action-icon action-button" title="Delete" onClick={() => handleDelete(row.original.id)}>
                            <i className="mdi mdi-delete new-text-danger"></i>
                        </button>
                    )}
                </div>
            ),
        },
    ];

    const handleDelete = (customer_id: string) => {
        Swal.fire({
            title: 'Delete Customer',
            text: "Are you sure you want to delete this customer?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                deleteCustomerMutate({ customer_id })
            }
        })
    };

    const handleBlockUnblock = (customer_id: string, status: boolean) => {
        const actionText = status ? "Block" : "Unblock";

        Swal.fire({
            title: `${actionText} Customer`,
            text: `Are you sure you want to ${actionText.toLowerCase()} this customer?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: status ? "#3085d6" : "#28a745",
            cancelButtonColor: "#d33",
            confirmButtonText: 'Yes, block it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                blockUnblockCustomerMutate({ customer_id, status });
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
                                            <li className="breadcrumb-item active">Customer</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Customer List</h4>

                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-body">
                                        <div className="table-responsive reactTables_wrapper p-1">
                                            {checkPermission('customers', 'add') && (
                                                <Link to='/customer/add' title="Add" className="btn btn-custom waves-effect waves-light mr-1">
                                                    Add
                                                </Link>
                                            )}

                                            {/* Table actions */}

                                            {/* {isSelectionRequired && !customerState.isActionDisabled ? ( */}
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
                                                data={customers}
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

export default Customer