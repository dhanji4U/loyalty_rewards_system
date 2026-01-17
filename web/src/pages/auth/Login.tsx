import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCookies } from 'react-cookie';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth } from '../../context/authContext';
import GLOBALS from '../../config/contants';

const Login: React.FC = () => {

    const navigate = useNavigate();
    const token = sessionStorage.getItem("AdminToken");
    const { isAuthenticated } = useAuth(); // Use AuthProvider's state

    // Redirect authenticated users to /dashboard
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    interface LoginFormData {
        email: string;
        password: string;
        rememberme?: boolean;
    }

    const validationSchema = Yup.object().shape({
        email: Yup.string()
            .email('Please write proper email address')
            .required('Please enter your email'),
        password: Yup.string()
            .required('Please enter your password'),
        rememberme: Yup.boolean()
    });

    const formOptions = { resolver: yupResolver(validationSchema) };
    const { register, handleSubmit, formState } = useForm<LoginFormData>(formOptions);
    const { errors } = formState;

    const [showPassword, setShowPassword] = useState(false);
    const [isChecked, setIsChecked] = useState(false);

    const [cookies] = useCookies(['remember_email', 'remember_pwd', 'remember_me']);
    const { login } = useAuth(); // Use the login function from context

    const onSubmit = async (data: LoginFormData) => {

        await login(data);
    };

    //To handle checkbox check and unchecked event
    const handleCheckboxChange = () => {
        setIsChecked(!isChecked);
    };

    return (
        <>
            <div className='loading authentication-bg authentication-bg-pattern'>
                <div className="account-pages">
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-md-8 col-lg-6 col-xl-4">
                                <div className="card bg-pattern mt-5 mb-5">

                                    <div className="card-body p-4">

                                        <div className="text-center w-75 m-auto">
                                            <div className="auth-logo">
                                                <Link to="/login" className="logo logo-dark text-center">
                                                    <span className="logo-lg">
                                                        <img src={GLOBALS.LOGO} alt={GLOBALS.APP_NAME} className='logo-img' />
                                                    </span>
                                                </Link>

                                                <Link to="/login" className="logo logo-light text-center">
                                                    <span className="logo-lg">
                                                        <img src={GLOBALS.LOGO} alt={GLOBALS.APP_NAME} className='logo-img' />
                                                    </span>
                                                </Link>
                                            </div>
                                            <p className="text-muted mb-4 mt-3">Enter your email address and password to access admin panel.</p>
                                        </div>

                                        <form onSubmit={handleSubmit(onSubmit)}>

                                            <div className="mb-3">
                                                <label htmlFor="emailaddress" className="form-label">Email address</label>
                                                <input className="form-control" type="email" id="emailaddress" defaultValue={cookies.remember_email} placeholder="Enter your email" {...register('email')} />
                                                <span className="validation_error">{errors.email?.message}</span>
                                            </div>

                                            <div className="mb-3">
                                                <label htmlFor="password" className="form-label">Password</label>
                                                <div className="input-group input-group-merge">
                                                    <input type={showPassword ? 'text' : 'password'} id="password" className="form-control" defaultValue={cookies.remember_pwd} placeholder="Enter your password" {...register('password')} />
                                                    <button type='button' className={`input-group-text ${showPassword ? 'show-password' : ''}`} data-password={showPassword} onClick={() => setShowPassword(!showPassword)}>
                                                        <span className="password-eye"></span>
                                                    </button>
                                                </div>
                                                <span className="validation_error">{errors.password?.message}</span>
                                            </div>

                                            <div className="mb-3">
                                                <input type="checkbox" className="form-check-input" id="rememberme" checked={isChecked} onClick={handleCheckboxChange} {...register('rememberme')} />
                                                <label className="form-check-label mx-1" htmlFor="checkbox-signin">Remember Me</label>
                                            </div>

                                            <div className="text-center d-grid">
                                                <button className="btn btn-custom waves-effect waves-light" type="submit">Log In</button>

                                                <Link to="/forgot-password" className="text-black-50 font-13 mt-3">
                                                    Forgot your password?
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
            </div>
        </>
    )
}

export default Login
