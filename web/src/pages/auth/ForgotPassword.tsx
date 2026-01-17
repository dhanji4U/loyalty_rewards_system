import React from 'react'
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorAlert, SuccessAlert } from '../../config/common';
import GLOBALS from '../../config/contants';
import { useMutation } from '@tanstack/react-query';
import { auth } from '../../api/apiService';

const ForgotPassword: React.FC = () => {

    interface ForgotPasswordFormData {
        email: string;
    }

    const navigate = useNavigate();

    // ✅ Yup schema
    const validationSchema = Yup.object().shape({
        email: Yup.string()
            .email('Please write proper email address')
            .required('Please enter your email'),
    });

    const formOptions = { resolver: yupResolver(validationSchema) };
    const { register, handleSubmit, formState } = useForm<ForgotPasswordFormData>(formOptions);
    const { errors } = formState;

    // ✅ React Query mutation
    const forgotPasswordMutation = useMutation({
        mutationFn: auth.userForgotPassword,
        onSuccess: (res) => {
            const { code, message } = res;
            if (code === 1) {
                SuccessAlert(message);
                navigate('/login');
            } else {
                ErrorAlert(message);
            }
        },
        onError: (error: any) => {
            ErrorAlert(error?.response?.data?.message || 'Oops! Something went wrong');
        },
    });

    const onSubmit = (data: { email: string }) => {
        forgotPasswordMutation.mutate(data);
    };

    return (
        <>
            <div className='loading authentication-bg authentication-bg-pattern'>
                <div className="account-pages mb-5">
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-md-8 col-lg-6 col-xl-4 mt-7">
                                <div className="card bg-pattern">

                                    <div className="card-body p-4">

                                        <div className="text-center w-100 m-auto">
                                            <div className="auth-logo">
                                                <Link to="/login" className="logo logo-dark text-center">
                                                    <span className="logo-lg">
                                                        <img src={GLOBALS.LOGO} alt={GLOBALS.APP_NAME} className='logo-img' />
                                                    </span>
                                                    <h2 className='mt-3'>Forgot Password</h2>
                                                </Link>
                                            </div>
                                            <p className="text-muted mb-3 mt-2">Enter your email address to reset password.</p>
                                        </div>

                                        <form onSubmit={handleSubmit(onSubmit)}>

                                            <div className="mb-3">
                                                <label htmlFor="emailaddress" className="form-label">Email Address</label>
                                                <input className="form-control" type="email" id="emailaddress" placeholder="Enter your email" {...register('email')} />
                                                <span className="validation_error">{errors.email?.message}</span>
                                            </div>

                                            <div className="text-center d-grid">
                                                <button className="btn btn-custom waves-effect waves-light" type="submit">Reset Password</button>

                                                <Link to="/login" className="text-black-50 font-13 mt-3">
                                                    Back to Login
                                                </Link>
                                            </div>
                                        </form>
                                    </div>
                                    {/* <!-- end card-body --> */}
                                </div>
                                {/* <!-- end card --> */}
                            </div>
                            {/* <!-- end col --> */}
                        </div>
                        {/* <!-- end row --> */}
                    </div>
                    {/* <!-- end container --> */}
                </div>
                {/* <!-- end page --> */}
            </div>
        </>
    )
}

export default ForgotPassword
