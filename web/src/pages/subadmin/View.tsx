import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { dateTimeConvert } from '../../config/common';
import GLOBALS from '../../config/contants';
import { getSubAdminDetails, getSubAdminModules } from '../../api/apiService';
import { useQuery } from '@tanstack/react-query';

const ViewSubAdmin: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const subAdminId = id ? Number(atob(id)) : NaN;

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['subadmin', subAdminId],
        queryFn: () => getSubAdminDetails({ subadmin_id: subAdminId }),
        enabled: !!subAdminId,
    });

    // Fetch sub admin modules
    const { data: subAdminModules, isLoading: isLoadingModules } = useQuery({
        queryKey: ["sub-admin-modules"],
        queryFn: () => getSubAdminModules({}),
    });

    const disabledPermissions = {
        transactions: ['view', 'edit'], // disable actions
        redemption_request: ['view', 'edit'], // disable actions
    };


    if (isLoading) return <div>Loading subadmin details...</div>;

    if (isError) {
        return (
            <div>
                <p>Error loading subadmin: {(error as any)?.message || 'Unknown error'}</p>
                <button onClick={() => navigate(-1)}>Go Back</button>
            </div>
        );
    }

    if (!data || data.code !== 1) {
        return <div>No subadmin data found.</div>;
    }

    const subAdminDetails = data.data;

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
                                            <li className="breadcrumb-item"><Link to='/sub-admin'>SubAdmins</Link></li>
                                            <li className="breadcrumb-item active">View SubAdmin</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">View SubAdmin</h4>
                                </div>
                            </div>
                        </div>

                        <div className="row">

                            <div className="col-lg-4 col-xl-4">
                                <div className="card text-center">
                                    <div className="card-body">
                                        <img src={subAdminDetails.profile_image} className="rounded-circle avatar-lg img-thumbnail" alt="profile-image" />
                                        <h5 className="font-family-primary fw-semibold">{subAdminDetails.name}</h5>
                                        <div className="text-start mt-3">
                                            <p className="text-muted mb-1 font-13"><strong>Mobile :</strong><span className="ms-1">{subAdminDetails.phone}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Email :</strong> <span className="ms-1">{subAdminDetails.email}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Role :</strong> <span className="ms-1">{subAdminDetails.role}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Created At :</strong> <span className="ms-1">{dateTimeConvert(subAdminDetails.created_at, GLOBALS.LONG_DATE)}</span></p>

                                            <p className="text-muted mb-1 font-13"><strong>Updated At :</strong> <span className="ms-1">{dateTimeConvert(subAdminDetails.updated_at, GLOBALS.LONG_DATE)}</span></p>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div className="col-lg-8 col-xl-8">
                                <div className="card">
                                    <div className="card-body">

                                        {/* Permissions */}
                                        <h4 className="mb-2">Permissions:</h4>

                                        {subAdminModules?.data?.length && subAdminDetails?.permissions ? (
                                            <div className="table-responsive">
                                                <table className="table table-bordered text-center">
                                                    <thead>
                                                        <tr>
                                                            <th>Module</th>
                                                            <th>View</th>
                                                            <th>Add</th>
                                                            <th>Edit</th>
                                                            <th>Delete</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {subAdminModules.data.map((module) => {
                                                            const moduleKey = module.key;
                                                            const modulePerms = subAdminDetails.permissions[moduleKey] || {};

                                                            return (
                                                                <tr key={moduleKey}>
                                                                    <td>{module.name}</td>
                                                                    {["view", "add", "edit", "delete"].map((action) => (
                                                                        <td key={action}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={!!modulePerms[action]}
                                                                                disabled
                                                                            />
                                                                        </td>
                                                                    ))}
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <p>No permissions assigned.</p>
                                        )}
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

export default ViewSubAdmin;
