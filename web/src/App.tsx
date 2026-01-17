import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/authContext";
import PrivateRoute from "./utils/privateRoute";
import { InfinitySpin } from "react-loader-spinner";
import AxiosInterceptor from "./api/axiosInstance";

const LoginPage = React.lazy(() => import("./pages/auth/Login"));
const ForgotPasswordPage = React.lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPasswordPage = React.lazy(() => import("./pages/auth/ResetPassword"));
const ChangePasswordPage = React.lazy(() => import("./pages/auth/ChangePassword"));
const MyProfilePage = React.lazy(() => import("./pages/auth/MyProfile"));
const DashboardPage = React.lazy(() => import("./pages/dashboard/Dashboard"));
const Setting = React.lazy(() => import("./pages/setting"));

const CustomerPage = React.lazy(() => import("./pages/customer/List"));
const AddCustomerPage = React.lazy(() => import("./pages/customer/Add"));
const EditCustomerPage = React.lazy(() => import("./pages/customer/Edit"));
const ViewCustomerPage = React.lazy(() => import("./pages/customer/View"));

const SubAdmin = React.lazy(() => import("./pages/subadmin/List"));
const AddSubAdmin = React.lazy(() => import("./pages/subadmin/Add"));
const EditSubAdmin = React.lazy(() => import("./pages/subadmin/Edit"));
const ViewSubAdmin = React.lazy(() => import("./pages/subadmin/View"));

const Transaction = React.lazy(() => import("./pages/transaction/List"));
const AddTransaction = React.lazy(() => import("./pages/transaction/Add"));
const EditTransaction = React.lazy(() => import("./pages/transaction/Edit"));
const ViewTransaction = React.lazy(() => import("./pages/transaction/View"));

const RedemptionRequest = React.lazy(() => import("./pages/redemption_request/List"));
const AddRedemptionRequest = React.lazy(() => import("./pages/redemption_request/Add"));
const EditRedemptionRequest = React.lazy(() => import("./pages/redemption_request/Edit"));
const ViewRedemptionRequest = React.lazy(() => import("./pages/redemption_request/View"));

const Redemption = React.lazy(() => import("./pages/redemption/List"));
const AddRedemption = React.lazy(() => import("./pages/redemption/Add"));
const ViewRedemption = React.lazy(() => import("./pages/redemption/View"));

const App: React.FC = () => {
  return (
    <>
      <AuthProvider>
        <AxiosInterceptor />
        <Suspense
          fallback={
            <div className="d-loader">
              <InfinitySpin width="300" color="#7366ff" />
            </div>
          }
        >
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            {/* Private Routes */}
            {/* <Route element={<PrivateRoute />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/my-profile" element={<MyProfilePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />

              <Route path="/sub-admin" element={<SubAdmin />} />
              <Route path="/sub-admin/add" element={<AddSubAdmin />} />
              <Route path="/sub-admin/edit/:id" element={<EditSubAdmin />} />
              <Route path="/sub-admin/view/:id" element={<ViewSubAdmin />} />

              <Route path="/customer" element={<CustomerPage />} />
              <Route path="/customer/add" element={<AddCustomerPage />} />
              <Route path="/customer/edit/:id" element={<EditCustomerPage />} />
              <Route path="/customer/view/:id" element={<ViewCustomerPage />} />

              <Route path="/transaction" element={<Transaction />} />
              <Route path="/transaction/add" element={<AddTransaction />} />
              <Route path="/transaction/edit/:id" element={<EditTransaction />} />
              <Route path="/transaction/view/:id" element={<ViewTransaction />} />

              <Route path="/redemption-request" element={<RedemptionRequest />} />
              <Route path="/redemption-request/add" element={<AddRedemptionRequest />} />
              <Route path="/redemption-request/edit/:id" element={<EditRedemptionRequest />} />
              <Route path="/redemption-request/view/:id" element={<ViewRedemptionRequest />} />

              <Route path="/redemption" element={<Redemption />} />
              <Route path="/redemption/add" element={<AddRedemption />} />
              <Route path="/redemption/edit/:id" element={<EditRedemption />} />
              <Route path="/redemption/view/:id" element={<ViewRedemption />} />

            </Route> */}

            <Route element={<PrivateRoute allowedRoles={['ADMIN', 'SUBADMIN']} />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/my-profile" element={<MyProfilePage />} />
              <Route path="/change-password" element={<ChangePasswordPage />} />
              <Route path="/setting" element={<Setting />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
              <Route path="/redemption" element={<Redemption />} />
              <Route path="/redemption/add" element={<AddRedemption />} />
              <Route path="/redemption/view/:id" element={<ViewRedemption />} />
              <Route path="/sub-admin" element={<SubAdmin />} />
              <Route path="/sub-admin/add" element={<AddSubAdmin />} />
              <Route path="/sub-admin/edit/:id" element={<EditSubAdmin />} />
              <Route path="/sub-admin/view/:id" element={<ViewSubAdmin />} />
            </Route>

            <Route element={<PrivateRoute requiredPermission="redemption_request" />}>
              <Route path="/redemption-request" element={<RedemptionRequest />} />
              <Route path="/redemption-request/add" element={<AddRedemptionRequest />} />
              <Route path="/redemption-request/edit/:id" element={<EditRedemptionRequest />} />
              <Route path="/redemption-request/view/:id" element={<ViewRedemptionRequest />} />
            </Route>

            <Route element={<PrivateRoute requiredPermission="customers" />}>
              <Route path="/customer" element={<CustomerPage />} />
              <Route path="/customer/add" element={<AddCustomerPage />} />
              <Route path="/customer/edit/:id" element={<EditCustomerPage />} />
              <Route path="/customer/view/:id" element={<ViewCustomerPage />} />
            </Route>

            <Route element={<PrivateRoute requiredPermission="transactions" />}>
              <Route path="/transaction" element={<Transaction />} />
              <Route path="/transaction/add" element={<AddTransaction />} />
              {/* <Route path="/transaction/edit/:id" element={<EditTransaction />} /> */}
              <Route path="/transaction/view/:id" element={<ViewTransaction />} />
            </Route>


            {/* Default Redirect */}
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </Suspense>
        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
      </AuthProvider>
    </>
  );
};

export default App;
