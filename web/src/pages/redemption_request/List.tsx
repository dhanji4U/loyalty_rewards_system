import React, { useState, useEffect, useRef } from "react";
import { ColumnDef, Row, Table } from "@tanstack/react-table";
import CommonTable from "../../components/react_table/TanstackTable";
import { Link } from "react-router-dom";
import { dateTimeConvert, ErrorAlert, SimpleAlert, SuccessAlert } from "../../config/common";
import Swal from "sweetalert2";
import { changeRedemptionRequestStatus, deleteRedemptionRequest, getRedemptionRequests } from "../../api/apiService";
import { useListQuery } from "../../hooks/useListQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { queryClient } from "../../utils/reactQuery";
import { checkPermission } from "../../utils/permissionUtils";

interface RedemptionRequest {
    id: string;
    points_requested: number;
    reward_type?: string; // e.g., 'Cashback', 'Coupon'
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    requested_at: Date | string;
    approved_at?: Date | string;
    is_deleted: boolean;
    created_at: Date | string;
    updated_at: Date | string;

    customer: {
        id: number;
        name: string;
    };

    requested_by: {
        id: number;
        name: string;
    };

    approved_by?: {
        id: number;
        name: string;
    };

    petrol_pump: {
        id: number;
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

// Assume user role is available (e.g., from context or auth)
const userRole = sessionStorage.getItem("AdminRole");

const RedemptionRequest: React.FC = () => {

    // const [redemptionRequests, setRedemptionRequests] = useState<RedemptionRequest[]>([]);
    // const [totalEntries, setTotalEntries] = useState(0);
    // const [rowCount, setRowCount] = useState(0);
    const [filtering, setFiltering] = useState("");
    const [page, setPage] = useState(1);

    // Simulate API call
    const isSelectionRequired = false; // Set dynamically based on your condition
    // const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

    // const { items: redemptionRequestList, totalCount, currentRowCount } = { items: [], totalCount: 0, currentRowCount: 0 };

    // const fetchRedemptionRequestList = (page: number = 1) => { // Called by CommonTable component's onPageChange prop
    // wrapper function that returns ApiResponse directly
    const getRedemptionRequestsData = (params: any) => getRedemptionRequests(params).then(res => res.data);


    const { data: apiResponse, isLoading } = useListQuery<any, {
        items: any[];
        totalCount: number;
        currentRowCount: number;
    }>({
        key: "redemptionRequestList",
        apiFn: getRedemptionRequestsData,
        params: {
            page: page,
            skip: (page - 1) * 10,
            limit: 10,
            search: filtering,
        },
    });

    const redemptionRequests = apiResponse?.items || [];
    const totalEntries = apiResponse?.totalCount || 0;
    const rowCount = apiResponse?.currentRowCount || 0;

    const { mutate: deleteRedemptionRequestMutate, isPending: isDeleting } = useApiMutation(deleteRedemptionRequest, {
        successMessage: "Redemption request removed successfully",
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["redemptionRequestList"] });
        },
    });

    const { mutate: acceptRedemptionRequestMutate } = useApiMutation(changeRedemptionRequestStatus, {
        successMessage: "Redemption request approved successfully",
        onSuccessCallback: () => queryClient.invalidateQueries({ queryKey: ["redemptionRequestList"] }),
    });

    const { mutate: rejectRedemptionRequestMutate } = useApiMutation(changeRedemptionRequestStatus, {
        successMessage: "Redemption request rejected successfully",
        onSuccessCallback: () => queryClient.invalidateQueries({ queryKey: ["redemptionRequestList"] }),
    });

    const tableColumns: ColumnDef<RedemptionRequest>[] = [
        ...(isSelectionRequired ? [{
            id: 'select',
            header: ({ table }: { table: Table<RedemptionRequest> }) => (
                <IndeterminateCheckbox
                    {...{
                        checked: table.getIsAllRowsSelected(),
                        indeterminate: table.getIsSomeRowsSelected(),
                        onChange: table.getToggleAllRowsSelectedHandler(),
                    }}
                />
            ),
            cell: ({ row }: { row: Row<RedemptionRequest> }) => (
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
            accessorKey: "requested_by.name",
            header: "Requested By",
            cell: (info) => info.row.original?.requested_by?.name || "-",
        },
        {
            accessorKey: "points_requested",
            header: "Points Requested",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "reward_type",
            header: "Reward Type",
            cell: (info) => info.getValue() || "-",
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "created_at",
            header: "Created Date",
            cell: (info) => dateTimeConvert(info.getValue() as string, 'DD-MM-YYYY HH:mm A'),
        },
        {
            accessorKey: "actions",
            header: "Actions",
            enableSorting: false,
            cell: ({ row }) => (
                <div className="actions">
                    {userRole == "ADMIN" && row.original.status == "PENDING" && (
                        <>
                            <button
                                className="action-icon action-button"
                                title="Accept"
                                onClick={() => handleAccept(row.original.id)}
                            >
                                <i className="mdi mdi-check new-text-success"></i>
                            </button>
                            <button
                                className="action-icon action-button"
                                title="Reject"
                                onClick={() => handleReject(row.original.id)}
                            >
                                <i className="mdi mdi-close new-text-danger"></i>
                            </button>
                        </>
                    )}
                    {userRole === "SUBADMIN" && (
                        <>
                            {checkPermission('redemption_request', 'edit') && (
                                <Link to={`/redemption-request/edit/${btoa(row.original.id)}`} title="Edit" className='action-icon'>
                                    <i className="mdi mdi-lead-pencil new-text-warning"></i>
                                </Link>
                            )}
                            {/* <Link to={`/redemption-request/view/${btoa(row.original.id)}`} title="View" className='action-icon'>
                                <i className="mdi mdi-eye new-text-info"></i>
                            </Link> */}
                            {checkPermission('redemption_request', 'delete') && (
                                <button className="action-icon action-button" title="Delete" onClick={() => handleDelete(row.original.id)}>
                                    <i className="mdi mdi-delete new-text-danger"></i>
                                </button>
                            )}
                        </>
                    )}
                </div>
            ),
        },
        // {
        //     accessorKey: "actions",
        //     header: "Actions",
        //     enableSorting: false,
        //     cell: ({ row }) => (
        //         <div className="actions">
        //             <Link to={`/redemption-request/edit/${btoa(row.original.id)}`} title="Edit" className='action-icon'>
        //                 <i className="mdi mdi-lead-pencil new-text-warning"></i>
        //             </Link>
        //             {/* <Link to={`/redemption-request/view/${btoa(row.original.id)}`} title="View" className='action-icon'>
        //                 <i className="mdi mdi-eye new-text-info"></i>
        //             </Link> */}
        //             <button className="action-icon action-button" title="Delete" onClick={() => handleDelete(row.original.id)}>
        //                 <i className="mdi mdi-delete new-text-danger"></i>
        //             </button>
        //         </div>
        //     ),
        // },
    ];

    const handleDelete = (redemption_request_id: string) => {
        Swal.fire({
            title: 'Delete Redemption Request',
            text: "Are you sure you want to delete this redemption request?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                deleteRedemptionRequestMutate({ redemption_request_id })
            }
        })
    };

    const handleAccept = (redemption_request_id: string) => {
        Swal.fire({
            title: "Accept Redemption Request",
            text: "Are you sure you want to accept this redemption request?",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, accept it!",
        }).then((result) => {
            if (result.isConfirmed) {
                acceptRedemptionRequestMutate({ redemption_request_id });
            }
        });
    };

    const handleReject = (redemption_request_id: string) => {
        Swal.fire({
            title: "Reject Redemption Request",
            text: "Please provide a reason for rejecting this redemption request:",
            icon: "question",
            input: "textarea",
            inputPlaceholder: "Enter rejection reason...",
            inputAttributes: {
                "aria-label": "Rejection reason",
            },
            showCancelButton: true,
            confirmButtonText: "Yes, reject it!",
            preConfirm: (reason) => {
                if (!reason) {
                    Swal.showValidationMessage("Rejection reason is required");
                    return false;
                }
                return reason;
            },
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                rejectRedemptionRequestMutate({ redemption_request_id, reason: result.value });
            }
        });
    };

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
                                            <li className="breadcrumb-item active">Redemption Request</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Redemption Request List</h4>

                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-body">
                                        <div className="table-responsive reactTables_wrapper p-1">
                                            {userRole === "SUBADMIN" && checkPermission('redemption_request', 'add') && (
                                                <Link to='/redemption-request/add' title="Add" className="btn btn-custom waves-effect waves-light mr-1">
                                                    Add
                                                </Link>
                                            )}

                                            <CommonTable
                                                columns={tableColumns}
                                                data={redemptionRequests}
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

export default RedemptionRequest