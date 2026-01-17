import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';

import { useApiMutation } from '../../hooks/useApiMutation';
import { auth } from '../../api/apiService';

interface ChangePasswordData {
    current_password: string;
    new_password: string;
    confirm_password: string;
}

const ChangePassword: React.FC = () => {

    const navigate = useNavigate();

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const validationSchema = Yup.object().shape({
        old_password: Yup.string()
            .required('Please enter old password'),
        new_password: Yup.string()
            .notOneOf([Yup.ref('old_password'), null], 'Your new password can not be same as your old password')
            .required('Please enter new password'),
        confirm_password: Yup.string()
            .oneOf([Yup.ref('new_password'), null], 'Your confirm password should be the same as your new password')
            .required('Please enter confirm password')
    });

    const formOptions = { resolver: yupResolver(validationSchema) };
    const { register, handleSubmit, formState } = useForm(formOptions);
    const { errors } = formState;

    const { mutate: updatePassword, isPending } = useApiMutation(auth.changePassword, {
        successMessage: "Password updated successfully",
        onSuccessCallback: () => navigate('/dashboard'),
    });

    const onSubmit = (data: any) => {

        const params: ChangePasswordData = {
            current_password: data.current_password,
            new_password: data.new_password,
            confirm_password: data.confirm_password
        };

        updatePassword(params);
    };

    return (
        <>
            {/* ================================ Start Page Content ================================== */}
            <div className="content-page">
                <div className="content">

                    {/* <!-- Start Content--> */}
                    <div className="container-fluid">

                        {/* <!-- start page title --> */}
                        <div className="row">
                            <div className="col-12">
                                <div className="page-title-box">
                                    <div className="page-title-right">
                                        <ol className="breadcrumb m-0">
                                            <li className="breadcrumb-item"><Link to="/dashboard">Dashboard</Link></li>
                                            <li className="breadcrumb-item active">Edit Password</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Change Password</h4>
                                </div>
                            </div>
                        </div>
                        {/* <!-- end page title -->  */}

                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-body">

                                        <form onSubmit={handleSubmit(onSubmit)}>

                                            <div className="row">

                                                {/* Old Password */}
                                                <div className="col-lg-12">
                                                    <div className="mb-3">
                                                        <label htmlFor="old_password" className="form-label">Old Password</label>
                                                        <div className="input-group input-group-merge">
                                                            <input type={showOldPassword ? 'text' : 'password'} id="old_password" className="form-control" placeholder="Enter old password" {...register('old_password')} />
                                                            <button type="button" className={`input-group-text ${showOldPassword ? 'show-password' : ''}`} aria-pressed={showOldPassword}
                                                                onClick={() => setShowOldPassword(!showOldPassword)}>
                                                                <span className="password-eye"></span>
                                                            </button>
                                                        </div>
                                                        <span className="validation_error">{errors.old_password?.message}</span>
                                                    </div>
                                                </div>

                                                {/* New Password */}
                                                <div className="col-lg-12">
                                                    <div className="mb-3">
                                                        <label htmlFor="new_password" className="form-label">New Password</label>
                                                        <div className="input-group input-group-merge">
                                                            <input type={showNewPassword ? 'text' : 'password'} id="new_password" className="form-control" placeholder="Enter new password" {...register('new_password')} />
                                                            <button type="button" className={`input-group-text ${showNewPassword ? 'show-password' : ''}`} aria-pressed={showNewPassword} onClick={() => setShowNewPassword(!showNewPassword)}>
                                                                <span className="password-eye"></span>
                                                            </button>
                                                        </div>
                                                        <span className="validation_error">{errors.new_password?.message}</span>
                                                    </div>
                                                </div>

                                                {/* Confirm Password */}
                                                <div className="col-lg-12">
                                                    <div className="mb-3">
                                                        <label htmlFor="confirm_password" className="form-label">Confirm Password</label>
                                                        <div className="input-group input-group-merge">
                                                            <input type={showConfirmPassword ? 'text' : 'password'} id="confirm_password" className="form-control" placeholder="Confirm new password" {...register('confirm_password')} />
                                                            <button type="button" className={`input-group-text ${showConfirmPassword ? 'show-password' : ''}`} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                                                <span className="password-eye"></span>
                                                            </button>
                                                        </div>
                                                        <span className="validation_error">{errors.confirm_password?.message}</span>
                                                    </div>
                                                </div>

                                                <div className="col-md-12 mt-3 text-center">

                                                    <button type="submit" className="btn btn-custom waves-effect waves-light mr-1">Update</button>

                                                    <button type="button" className="btn btn-cancel waves-effect waves-light" onClick={() => navigate(-1)}>Cancel</button>
                                                </div>
                                            </div>
                                            {/* <!-- end col --> */}
                                        </form>
                                        {/* <!-- end form --> */}
                                    </div>
                                    {/* <!-- end row--> */}
                                </div>
                                {/* <!-- end card-body --> */}
                            </div>
                            {/* <!-- end card --> */}
                        </div>
                        {/* <!-- end col --> */}
                    </div>
                    {/* <!-- end row --> */}
                </div>
                {/* <!-- container --> */}
            </div >
            {/* <!-- content --> */}

            {/* ================================ End Page content ============================== */}
        </>
    )
}

export default ChangePassword
