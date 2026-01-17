// src/utils/PrivateRoute.tsx
import React from "react";
import { Navigate, Outlet, useLocation, useMatches } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";

// Define props for optional role and permission check
interface PrivateRouteProps {
    allowedRoles?: string[]; // e.g., ['SUBADMIN']
    requiredPermission?: string; // e.g., 'customers', 'transactions'
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({
    allowedRoles = [],
    requiredPermission = null,
}) => {
    const location = useLocation();
    const token = sessionStorage.getItem("AdminToken");
    const userData = sessionStorage.getItem("AdminData");

    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    const user = JSON.parse(userData);
    const { role, permissions } = user;

    // Check allowed roles
    if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    // Check permission only for SUBADMIN
    if (
        role === "SUBADMIN" &&
        requiredPermission &&
        (!permissions?.[requiredPermission] ||
            !Object.values(permissions[requiredPermission]).some((v) => v))
    ) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <MainLayout>
            <Outlet />
        </MainLayout>
    );
};

export default PrivateRoute;
