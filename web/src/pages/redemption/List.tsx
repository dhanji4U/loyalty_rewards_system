import React, { useState, useEffect, useRef } from "react";
import { ColumnDef, Row, Table } from "@tanstack/react-table";
import CommonTable from "../../components/react_table/TanstackTable";
import { Link } from "react-router-dom";
import { dateTimeConvert } from "../../config/common";
import Swal from "sweetalert2";
import { deleteRedemption, getRedemptions } from "../../api/apiService";
import { useListQuery } from "../../hooks/useListQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { queryClient } from "../../utils/reactQuery";

interface Redemption {
    id: string;
    points_redeemed: number;
    reward_type?: string;
    is_deleted: boolean;
    created_at: Date | string;
    updated_at: Date | string;

    customer: {
        id: number;
        name: string;
    };

    admin: {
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


const Redemption: React.FC = () => {

    const [filtering, setFiltering] = useState("");
    const [page, setPage] = useState(1);

    // wrapper function that returns ApiResponse directly
    const getRedemptionsData = (params: any) => getRedemptions(params).then(res => res.data);

    const { data: apiResponse, isLoading } = useListQuery<any, {
        items: any[];
        totalCount: number;
        currentRowCount: number;
    }>({
        key: "redemptionList",
        apiFn: getRedemptionsData,
        params: {
            page: page,
            skip: (page - 1) * 10,
            limit: 10,
            search: filtering,
        },
    });

    const redemptions = apiResponse?.items || [];
    const totalEntries = apiResponse?.totalCount || 0;
    const rowCount = apiResponse?.currentRowCount || 0;

    const { mutate: deleteRedemptionMutate, isPending: isDeleting } = useApiMutation(deleteRedemption, {
        successMessage: "Redemption removed successfully",
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["redemptionList"] });
        },
    });

    const tableColumns: ColumnDef<Redemption>[] = [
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
        // {
        //     accessorKey: "admin.name",
        //     header: "Approved By",
        //     cell: (info) => info.row.original?.admin?.name || "-",
        // },
        // {
        //     accessorKey: "petrol_pump.name",
        //     header: "Petrol Pump",
        //     cell: (info) => info.row.original?.petrol_pump?.name || "-",
        // },
        {
            accessorKey: "points_redeemed",
            header: "Points Redeemed",
            cell: (info) => info.getValue(),
        },
        {
            accessorKey: "reward_type",
            header: "Reward Type",
            cell: (info) => info.getValue() || "-",
        },
        {
            accessorKey: "created_at",
            header: "Created Date",
            cell: (info) => dateTimeConvert(info.getValue() as string, 'DD-MM-YYYY HH:mm A'),
        },
        {
            accessorKey: "action",
            header: "Actions",
            enableSorting: false,
            cell: ({ row }) => (
                <div className="actions">
                    <button className="action-icon action-button" title="Delete" onClick={() => handleDelete(row.original.id)}>
                        <i className="mdi mdi-delete new-text-danger"></i>
                    </button>
                </div>
            ),
        },
    ];

    const handleDelete = (redemption_id: string) => {
        Swal.fire({
            title: 'Delete Redemption',
            text: "Are you sure you want to delete this redemption?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                deleteRedemptionMutate({ redemption_id });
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
                                            <li className="breadcrumb-item active">Redemption</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Redemption List</h4>
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-body">
                                        <div className="table-responsive reactTables_wrapper p-1">
                                            <Link to='/redemption/add' title="Add" className="btn btn-custom waves-effect waves-light mr-1">
                                                Add
                                            </Link>

                                            <CommonTable
                                                columns={tableColumns}
                                                data={redemptions}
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

export default Redemption