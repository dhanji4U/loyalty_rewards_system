import React from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const LeftSidebar: React.FC = () => {

    const location = useLocation();

    const user = JSON.parse(sessionStorage.getItem("AdminData"));
    const role = user?.role;
    const permissions = user?.permissions;

    // For SUBADMIN only, check if any permission is true for a given module
    const hasPermission = (module) => {
        if (role !== 'SUBADMIN') return true; // ADMIN has all access
        if (!permissions || !permissions[module]) return false;
        return Object.values(permissions[module]).some((val) => val === true);
    };

    return (
        <>
            {/* <!-- ========== Left Sidebar Start ========== --> */}
            <div className="left-side-menu">

                <div className="h-100" data-simplebar>

                    {/* <!-- User box --> */}
                    <div className="user-box text-center">
                        <img src="../assets/images/users/user-1.jpg" alt="user-img" title="Mat Helme" className="rounded-circle avatar-md" />
                        <div className="dropdown">
                            <a href="javascript: void(0);" className="text-dark dropdown-toggle h5 mt-2 mb-1 d-block"
                                data-bs-toggle="dropdown">Geneva Kennedy</a>
                            <div className="dropdown-menu user-pro-dropdown">

                                {/* <!-- item--> */}
                                <a href="javascript:void(0);" className="dropdown-item notify-item">
                                    <i className="fe-user me-1"></i>
                                    <span>My Account</span>
                                </a>

                                {/* <!-- item--> */}
                                <a href="javascript:void(0);" className="dropdown-item notify-item">
                                    <i className="fe-settings me-1"></i>
                                    <span>Settings</span>
                                </a>

                                {/* <!-- item--> */}
                                <a href="javascript:void(0);" className="dropdown-item notify-item">
                                    <i className="fe-lock me-1"></i>
                                    <span>Lock Screen</span>
                                </a>

                                {/* <!-- item--> */}
                                <a href="javascript:void(0);" className="dropdown-item notify-item">
                                    <i className="fe-log-out me-1"></i>
                                    <span>Logout</span>
                                </a>

                            </div>
                        </div>
                        <p className="text-muted">Admin Head</p>
                    </div>

                    {/* <!--- Sidemenu --> */}
                    <div id="sidebar-menu">

                        <ul id="side-menu">

                            <li className="menu-title">Navigation</li>

                            <li className={`${location.pathname.split('/')[1] === 'dashboard' ? "menuitem-active" : ""}`} >
                                <Link to="/dashboard" className={`${location.pathname === '/dashboard' ? "active" : ""}`} >
                                    <i className="mdi mdi-view-dashboard-outline"></i>
                                    <span className='text-uppercase'> Dashboard </span>
                                </Link>
                            </li>

                            {/* Permission-based Menus */}
                            {hasPermission('customers') && (
                                <li className={`${location.pathname.includes('/customer') ? 'menuitem-active' : ''}`}>
                                    <Link to="/customer" className={`${location.pathname === '/customer' ? 'active' : ''}`}>
                                        <i className="mdi mdi-account-multiple-outline"></i>
                                        <span className="text-uppercase">Customers</span>
                                    </Link>
                                </li>
                            )}

                            {/* Example for Sub Admin menu */}
                            {role === 'ADMIN' && (
                                <li className={`${location.pathname.includes('/sub-admin') ? 'menuitem-active' : ''}`}>
                                    <Link to="/sub-admin" className={`${location.pathname === '/sub-admin' ? 'active' : ''}`}>
                                        <i className="mdi mdi-account-outline"></i>
                                        <span className="text-uppercase">Sub Admins</span>
                                    </Link>
                                </li>
                            )}

                            {hasPermission('transactions') && (
                                <li className={`${location.pathname.includes('/transaction') ? 'menuitem-active' : ''}`}>
                                    <Link to="/transaction" className={`${location.pathname === '/transaction' ? 'active' : ''}`}>
                                        <i className="mdi mdi-currency-inr"></i>
                                        <span className="text-uppercase">Transactions</span>
                                    </Link>
                                </li>
                            )}

                            {/* Role-based Menus */}
                            {hasPermission('redemption_request') && (
                                <li className={`${location.pathname.includes('/redemption-request') ? 'menuitem-active' : ''}`}>
                                    <Link to="/redemption-request" className={`${location.pathname === '/redemption-request' ? 'active' : ''}`}>
                                        <i className="mdi mdi-arrow-down-bold-box-outline"></i>
                                        <span className="text-uppercase">Redemption Request</span>
                                    </Link>
                                </li>
                            )}

                            {role === 'ADMIN' && (
                                <li className={`${location.pathname.includes('/redemption') ? 'menuitem-active' : ''}`}>
                                    <Link to="/redemption" className={`${location.pathname === '/redemption' ? 'active' : ''}`}>
                                        <i className="mdi mdi-currency-inr"></i>
                                        <span className="text-uppercase">Redemption</span>
                                    </Link>
                                </li>
                            )}



                            {/* 

                            <li>
                                <a href="#sidebarEcommerce" data-bs-toggle="collapse">
                                    <i className="mdi mdi-cart-outline"></i>
                                    <span> Ecommerce </span>
                                    <span className="menu-arrow"></span>
                                </a>
                                <div className="collapse" id="sidebarEcommerce">
                                    <ul className="nav-second-level">
                                        <li>
                                            <a href="ecommerce-dashboard.html">Dashboard</a>
                                        </li>
                                        <li>
                                            <a href="ecommerce-products.html">Products</a>
                                        </li>
                                        <li>
                                            <a href="ecommerce-product-detail.html">Product Detail</a>
                                        </li>
                                    </ul>
                                </div>
                            </li> */}
                        </ul>
                    </div>
                    {/* <!-- End Sidebar --> */}

                    <div className="clearfix"></div>

                </div>
                {/* <!-- Sidebar -left --> */}
            </div>
            {/* <!-- Left Sidebar End --> */}
        </>
    )
}

export default LeftSidebar
