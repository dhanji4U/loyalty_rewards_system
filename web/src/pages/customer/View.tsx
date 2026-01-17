import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ColumnDef, Row, Table } from "@tanstack/react-table";
import { dateTimeConvert } from '../../config/common';
import GLOBALS from '../../config/contants';
import { useQuery } from '@tanstack/react-query';
import { getCustomerDetails, getRedemptions, getTransactions } from '../../api/apiService';
import { useListQuery } from '../../hooks/useListQuery';
import CommonTable from '../../components/react_table/TanstackTable';

interface Transaction {
    id: string;
    amount: number;
    fuel_type: 'PETROL' | 'DIESEL' | 'CNG';
    created_at: Date | string;
    admin: {
        name: string;
    };
    petrol_pump: {
        name: string;
    };
}

interface Redemption {
    id: string;
    points_redeemed: number;
    reward_type?: string;
    is_deleted: boolean;
    created_at: Date | string;
    updated_at: Date | string;
    admin: {
        id: number;
        name: string;
    };
    petrol_pump: {
        id: number;
        name: string;
    };
}


const ViewCustomer: React.FC = () => {

    const navigate = useNavigate();
    const { id } = useParams();

    // Decode base64 ID safely
    const customerId = id ? Number(atob(id)) : null;

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["customer", customerId],
        queryFn: () => getCustomerDetails({ customer_id: customerId }),
        enabled: !!customerId,
    });

    const [filtering, setFiltering] = useState("");
    const [page, setPage] = useState(1);

    // wrapper function that returns ApiResponse directly
    const getTransactionsData = (params: any) => getTransactions(params).then(res => res.data);

    const { data: apiResponse, isTransactionLoading } = useListQuery<any, {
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
            customer_id: customerId,
        },
    });

    const transactions = apiResponse?.items || [];
    const totalEntries = apiResponse?.totalCount || 0;
    const rowCount = apiResponse?.currentRowCount || 0;

    const tableColumns: ColumnDef<Transaction>[] = [
        {
            accessorKey: "id",
            header: "ID",
            cell: (info) => info.getValue(),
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
    ];

    const [redemptionfiltering, setRedemptionFiltering] = useState("");
    const [redemptionPage, setRedemptionPage] = useState(1);

    // wrapper function that returns ApiResponse directly
    const getRedemptionsData = (params: any) => getRedemptions(params).then(res => res.data);

    const { data: redemptionApiResponse, isRedemptionLoading } = useListQuery<any, {
        items: any[];
        totalCount: number;
        currentRowCount: number;
    }>({
        key: "redemptionList",
        apiFn: getRedemptionsData,
        params: {
            page: redemptionPage,
            skip: (redemptionPage - 1) * 10,
            limit: 10,
            search: redemptionfiltering,
            customer_id: customerId,
        },
    });

    const redemptions = redemptionApiResponse?.items || [];
    const redemptionTotalEntries = redemptionApiResponse?.totalCount || 0;
    const redemptionRowCount = redemptionApiResponse?.currentRowCount || 0;

    const redemptionTableColumns: ColumnDef<Redemption>[] = [
        {
            accessorKey: "id",
            header: "ID",
            cell: (info) => info.getValue(),
        },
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
    ];

    if (isLoading) return <div>Loading customer details...</div>;

    if (isError) {
        return (
            <div>
                <p>Error loading customer: {(error as any)?.message || 'Unknown error'}</p>
                <button onClick={() => navigate(-1)}>Go Back</button>
            </div>
        );
    }

    if (!data || data.code !== 1) {
        return <div>No customer data found.</div>;
    }

    const customerDetails = data.data;

    return (
        <>
            {/* ================================ Start Page Content ================================== */}
            <div className="content-page">
                <div className="content">

                    {/* Start Conten */}
                    <div className="container-fluid">

                        {/* start page title */}
                        <div className="row">
                            <div className="col-12">
                                <div className="page-title-box">
                                    <div className="page-title-right">
                                        <ol className="breadcrumb m-0">
                                            <li className="breadcrumb-item"><Link to='/dashboard'>Dashboard</Link></li>
                                            <li className="breadcrumb-item active"><Link to='/customer'>Customers</Link></li>
                                            <li className="breadcrumb-item active">View Customer</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">View Customer</h4>
                                </div>
                            </div>
                        </div>

                        {/* Start Post Details */}
                        <div className="row">
                            <div className="col-lg-4 col-xl-4">
                                <div className="card text-center">
                                    <div className="card-body">
                                        <img src={customerDetails.profile_image} className="rounded-circle avatar-lg img-thumbnail" alt="profile-image" />
                                        <h5 className="font-family-primary fw-semibold">{customerDetails.name}</h5>
                                        <div className="text-start mt-3">
                                            <p className="text-muted mb-1 font-13"><strong>Mobile :</strong><span className="ms-1">{customerDetails.phone}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Email :</strong> <span className="ms-1">{customerDetails.email}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Total Earned Points :</strong> <span className="ms-1">{customerDetails.total_earned}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Total Redeemed Points :</strong> <span className="ms-1">{customerDetails.total_redeemed}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Current Balance Points :</strong> <span className="ms-1">{customerDetails.current_balance}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Created At :</strong> <span className="ms-1">{dateTimeConvert(customerDetails.created_at, GLOBALS.LONG_DATE)}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Updated At :</strong> <span className="ms-1">{dateTimeConvert(customerDetails.updated_at, GLOBALS.LONG_DATE)}</span></p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-8 col-xl-8">
                                <div className="card">
                                    <div className="card-body">
                                        <ul className="nav nav-pills nav-fill navtab-bg" role="tablist">
                                            <li className="nav-item" role="presentation">
                                                <a href="#transaction" data-bs-toggle="tab" aria-expanded="false" className="nav-link active" aria-selected="true" role="tab">
                                                    Transaction
                                                </a>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <a href="#redemption" data-bs-toggle="tab" aria-expanded="true" className="nav-link" aria-selected="false" role="tab" tabIndex="-1">
                                                    Redemption
                                                </a>
                                            </li>
                                        </ul>
                                        <div className="tab-content">
                                            <div className="tab-pane active show" id="transaction" role="tabpanel">
                                                <div className="table-responsive reactTables_wrapper p-1">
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

                                            <div className="tab-pane" id="redemption" role="tabpanel">
                                                <div className="table-responsive reactTables_wrapper p-1">
                                                    <CommonTable
                                                        columns={redemptionTableColumns}
                                                        data={redemptions}
                                                        totalEntries={redemptionTotalEntries}
                                                        rowCount={redemptionRowCount}
                                                        page={redemptionPage}
                                                        setPage={setRedemptionPage}
                                                        filtering={redemptionfiltering}
                                                        setFiltering={setRedemptionFiltering}
                                                        onRowSelectionChange={() => { }}
                                                        isLoading={isRedemptionLoading}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ViewCustomer;