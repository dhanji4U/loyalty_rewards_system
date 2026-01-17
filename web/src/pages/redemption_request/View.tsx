import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { dateTimeConvert } from '../../config/common';
import GLOBALS from '../../config/contants';
import { useQuery } from '@tanstack/react-query';
import { getTransactionDetails } from '../../api/apiService';

const ViewRedemptionRequest: React.FC = () => {

    const navigate = useNavigate();
    const { id } = useParams();

    // Decode base64 ID safely
    const transactionId = id ? Number(atob(id)) : null;

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["transaction", transactionId],
        queryFn: () => getTransactionDetails({ transaction_id: transactionId }),
        enabled: !!transactionId,
    });

    if (isLoading) return <div>Loading transaction details...</div>;

    if (isError) {
        return (
            <div>
                <p>Error loading transaction: {(error as any)?.message || 'Unknown error'}</p>
                <button onClick={() => navigate(-1)}>Go Back</button>
            </div>
        );
    }

    if (!data || data.code !== 1) {
        return <div>No transaction data found.</div>;
    }

    const transactionDetails = data.data;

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
                                            <li className="breadcrumb-item active"><Link to='/transaction'>Transactions</Link></li>
                                            <li className="breadcrumb-item active">View Transaction</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">View Transaction</h4>
                                </div>
                            </div>
                        </div>

                        {/* Start Post Details */}
                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <button className="button" onClick={() => navigate(-1)}>
                                        <div className="button-box">
                                            <span className="button-elem">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 40">
                                                    <path d="M46 20.038c0-.7-.3-1.5-.8-2.1l-16-17c-1.1-1-3.2-1.4-4.4-.3-1.2 1.1-1.2 3.3 0 4.4l11.3 11.9H3c-1.7 0-3 1.3-3 3s1.3 3 3 3h33.1l-11.3 11.9c-1 1-1.2 3.3 0 4.4 1.2 1.1 3.3.8 4.4-.3l16-17c.5-.5.8-1.1.8-1.9z"></path>
                                                </svg>
                                            </span>
                                        </div>
                                    </button>
                                    <div className="card-body">
                                        <div className="row">
                                            <div className="col-lg-12">
                                                <div className="border-2 card shadow-none">
                                                    <div className="card-body">
                                                        {/* <h5 className="font-family-primary fw-semibold">{transactionDetails.id}</h5> */}
                                                        <p className="mb-0"><span className="fw-semibold me-2">Customer Name:</span> {transactionDetails.customer.name}</p>
                                                        <p className="mb-0"><span className="fw-semibold me-2">Amount:</span> {transactionDetails.amount}</p>
                                                        <p className="mb-0"><span className="fw-semibold me-2">Fuel Type:</span> {transactionDetails.fuel_type}</p>
                                                        <p className="mb-0"><span className="fw-semibold me-2">Handled By (Admin):</span> {transactionDetails.admin.name}</p>
                                                        <p className="mb-0"><span className="fw-semibold me-2">Created At:</span> {dateTimeConvert(transactionDetails.created_at, GLOBALS.LONG_DATE)}</p>
                                                        <p className="mb-0"><span className="fw-semibold me-2">Updated At:</span> {dateTimeConvert(transactionDetails.updated_at, GLOBALS.LONG_DATE)}</p>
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
            </div>
        </>
    );
};

export default ViewRedemptionRequest;