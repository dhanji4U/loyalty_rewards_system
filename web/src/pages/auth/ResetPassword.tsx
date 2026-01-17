import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { auth } from '../../api/apiService';
import GLOBALS from '../../config/contants';
import { ErrorAlert, SuccessAlert } from '../../config/common';
import { useApiMutation } from '../../hooks/useApiMutation';

const ResetPassword: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useParams();

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isValidToken, setIsValidToken] = useState<boolean | null>(null);
    const [errorMessage, setErrorMessage] = useState("");


    const { mutate: verifyToken } = useApiMutation(auth.resetPasswordTokenVerification, {
        onSuccessCallback: () => {
            setIsValidToken(true);
        },
        onErrorCallback: (error: any) => {
            setErrorMessage(error?.response?.data?.message || "Something went wrong. Please try again.");
            setIsValidToken(false);
        },
        errorMessage: "Invalid or expired token.",
    });

    const { mutate: resetPassword } = useApiMutation(auth.resetPassword, {
        onSuccessCallback: () => {
            SuccessAlert("Password has been reset successfully!");
            navigate("/login");
        },
        errorMessage: "Failed to reset password. Please try again.",
    });

    useEffect(() => {
        if (!token) {
            setErrorMessage("Invalid password reset link.");
            setIsValidToken(false);
            return;
        }

        verifyToken({ reset_token: token });
    }, [token]);

    const passwordValidation = Yup.string()
        .min(8, "Password must be at least 8 characters")
        .matches(/[a-z]/, "Password must contain at least one lowercase letter")
        .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
        .matches(/\d/, "Password must contain at least one number")
        .matches(/[@$!%*?&]/, "Password must contain at least one special character (@$!%*?&)")
        .required("Please enter new password");

    const validationSchema = Yup.object().shape({
        new_password: passwordValidation,
        confirm_password: Yup.string()
            .oneOf([Yup.ref('new_password'), null], 'Your confirm password should be the same as your new password')
            .required('Please enter confirm password')
    });

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(validationSchema)
    });

    const onSubmit = async (data: any) => {
        if (!token) {
            ErrorAlert("Missing reset token.");
            return;
        }

        const params = {
            reset_token: token,
            new_password: data.new_password,
            confirm_password: data.confirm_password,
        };

        resetPassword(params);
    };

    // Show loading screen while verifying token
    if (isValidToken === null) {
        return (
            <div className='authentication-bg authentication-bg-pattern'>
                <div className="container text-center mt-7">
                    <h4>Verifying reset token...</h4>
                </div>
            </div>
        );
    }

    // Invalid token UI
    if (!isValidToken) {
        return (
            <div className='authentication-bg authentication-bg-pattern'>
                <div className="container text-center mt-7">
                    <h4 className="text-danger">{errorMessage}</h4>
                    <Link to="/login" className="btn btn-primary mt-3">Back to Login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className='authentication-bg authentication-bg-pattern'>
            <div className="account-pages mb-5">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-md-8 col-lg-6 col-xl-4 mt-7">
                            <div className="card bg-pattern">
                                <div className="card-body p-4">
                                    <div className="text-center w-100 m-auto">
                                        <div className="auth-logo">
                                            <span className="logo-lg">
                                                <img src={GLOBALS.LOGO} alt={GLOBALS.APP_NAME} className='logo-img' />
                                            </span>
                                            <h2 className='mb-2'>Reset Password</h2>
                                        </div>
                                        <p className="text-muted my-2">Enter and confirm your new password below.</p>
                                    </div>

                                    <form onSubmit={handleSubmit(onSubmit)}>
                                        {/* New Password */}
                                        <div className="mb-3">
                                            <label className="form-label">New Password</label>
                                            <div className="input-group input-group-merge">
                                                <input
                                                    type={showNewPassword ? 'text' : 'password'}
                                                    className="form-control"
                                                    placeholder="Enter new password"
                                                    {...register('new_password')}
                                                />
                                                <button type="button" className="input-group-text" onClick={() => setShowNewPassword(!showNewPassword)}>
                                                    <span className="password-eye" />
                                                </button>
                                            </div>
                                            <span className="validation_error">{errors.new_password?.message}</span>
                                        </div>

                                        {/* Confirm Password */}
                                        <div className="mb-3">
                                            <label className="form-label">Confirm Password</label>
                                            <div className="input-group input-group-merge">
                                                <input
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    className="form-control"
                                                    placeholder="Confirm password"
                                                    {...register('confirm_password')}
                                                />
                                                <button type="button" className="input-group-text" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                                    <span className="password-eye" />
                                                </button>
                                            </div>
                                            <span className="validation_error">{errors.confirm_password?.message}</span>
                                        </div>

                                        <div className="text-center d-grid">
                                            <button className="btn btn-custom" type="submit">Save</button>
                                            <Link to="/login" className="text-black-50 font-13 mt-3">Back to Login</Link>
                                        </div>
                                    </form>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
