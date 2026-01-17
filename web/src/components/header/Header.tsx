import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/authContext'
import GLOBALS from '../../config/contants';
import { useUserDetails } from '../../hooks/useUserDetails';
import { queryClient } from '../../utils/reactQuery';
const Header: React.FC = () => {

    const { logout } = useAuth();
    const { data: userDetails, isLoading, isError } = useUserDetails();

    const handleLogout = async () => {
        await logout();
        queryClient.removeQueries(['userDetails']);

    }

    return (
        <>
            {/* <!-- Topbar Start --> */}
            <div className="navbar-custom">
                <div className="container-fluid">
                    <ul className="list-unstyled topnav-menu float-end mb-0">

                        <li className="dropdown notification-list topbar-dropdown">
                            <Link className="nav-link dropdown-toggle nav-user me-0 waves-effect waves-light" data-bs-toggle="dropdown" to="#" role="button" aria-haspopup="false" aria-expanded="false">
                                <img src={userDetails?.data?.profile_image} alt="user-image" className="rounded-circle" /><i className="mdi mdi-chevron-down"></i>
                                {/* <span className="pro-user-name ms-1">
                                    {userDetails?.data?.name} <i className="mdi mdi-chevron-down"></i>
                                </span> */}
                            </Link>
                            <div className="dropdown-menu dropdown-menu-end profile-dropdown ">
                                {/* <!-- item--> */}
                                <div className="dropdown-header noti-title">
                                    <h6 className="text-overflow m-0">Welcome !</h6>
                                </div>

                                {/* <!-- item--> */}
                                <Link to="/my-profile" className="dropdown-item notify-item">
                                    <i className="fe-user"></i>
                                    <span>My Account</span>
                                </Link>

                                <div className="dropdown-divider"></div>

                                {/* <!-- item--> */}
                                <button onClick={handleLogout} className="dropdown-item notify-item">
                                    <i className="fe-log-out"></i>
                                    <span>Logout</span>
                                </button>

                            </div>
                        </li>

                    </ul>

                    {/* <!-- LOGO --> */}
                    <div className="logo-box">
                        <Link to="/" className="logo logo-dark text-center">
                            <span className="logo-sm">
                                {/* <img src="/assets/images/logo-sm.png" alt="" height="22" /> */}
                                <span className="logo-lg-text-light">{GLOBALS.APP_NAME}</span>
                            </span>
                            <span className="logo-lg">
                                {/* <img src="/assets/images/logo-dark.png" alt="" height="20" /> */}
                                <span className="logo-lg-text-light">{GLOBALS.APP_NAME}</span>
                            </span>
                        </Link>

                        <Link to="/" className="logo logo-light text-center">
                            <span className="logo-sm">
                                {/* <img src="/assets/images/logo-sm.png" alt="" height="22" /> */}
                                <span className="logo-lg-text-light">{GLOBALS.APP_NAME}</span>

                            </span>
                            <span className="logo-lg">
                                {/* <img src="/assets/images/logo-light.png" alt="" height="20" /> */}
                                <span className="logo-lg-text-light">{GLOBALS.APP_NAME}</span>

                            </span>
                        </Link>
                    </div>

                    <ul className="list-unstyled topnav-menu topnav-menu-left m-0">
                        <li>
                            <button className="button-menu-mobile waves-effect waves-light">
                                <i className="fe-menu"></i>
                            </button>
                        </li>

                        <li>
                            {/* <!-- Mobile menu toggle (Horizontal Layout)--> */}
                            <Link to={'#'} className="navbar-toggle nav-link" data-bs-toggle="collapse" data-bs-target="#topnav-menu-content">
                                <div className="lines">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </Link>
                            {/* <!-- End mobile menu toggle--> */}
                        </li>

                    </ul>
                    <div className="clearfix"></div>
                </div>
            </div>
            {/* <!-- end Topbar --> */}
        </>
    )
}

export default Header
