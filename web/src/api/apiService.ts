import { axiosInstance } from "../hooks/useAxiosInterceptor";

interface LoginData {
    email: string;
    password: string;
}

interface ChangePasswordData {
    current_password: string;
    new_password: string;
    confirm_password: string;
}

interface EditProfileData {
    name?: string;
    email?: string;
    phone?: string;
}

interface ForgotPasswordData {
    email: string;
}

interface ResetPasswordData {
    token: string;
    newPassword: string;
}

interface OTPVerificationData {
    email: string;
    otp: string;
}

interface ResetPasswordTokenVerificationData {
    reset_token: string;
}

interface OTPResendData {
    email: string;
}

interface Customer {
    name: string;
    country_code: string;
    phone: string;
    email: string;
    profile_image: string;
}

interface SubAdmin {
    name: string;
    country_code: string;
    phone: string;
    email: string;
    profile_image: string;
}

// Define API response type
interface ApiResponse<T = any> {
    code: number;
    message: string;
    data: T;
}


export const auth = {
    userLogin: (data: LoginData) => axiosInstance.post<ApiResponse>('user/auth/login', data),
    userLogout: (data: any) => axiosInstance.post<ApiResponse>('user/auth/logout', data),
    changePassword: (data: ChangePasswordData) => axiosInstance.patch<ApiResponse>('user/auth/change_password', data),
    userDetails: (data: any) => axiosInstance.get<ApiResponse>('user/auth/user_details', data),
    editProfile: (data: EditProfileData) => axiosInstance.put<ApiResponse>('user/auth/edit_profile', data),
    userForgotPassword: (data: ForgotPasswordData) => axiosInstance.post<ApiResponse>('user/auth/forgot_password', data),
    resetPassword: (data: ResetPasswordData) => axiosInstance.patch<ApiResponse>('user/auth/reset_password', data),
    resetPasswordTokenVerification: (data: ResetPasswordTokenVerificationData) => axiosInstance.post<ApiResponse>('user/auth/reset_password_token_verification', data),
    otpVerify: (data: OTPVerificationData) => axiosInstance.post<ApiResponse>('user/auth/otp_verification', data),
    otpResend: (data: OTPResendData) => axiosInstance.post<ApiResponse>('user/auth/otp_resend', data),
};

export const getCustomers = (data: any) => axiosInstance.post<ApiResponse>('user/customer/customer_list', data);
export const addCustomer = (data: Customer) => axiosInstance.post<ApiResponse>('user/customer/add_customer', data);
export const editCustomer = (data: Customer) => axiosInstance.put<ApiResponse>('user/customer/edit_customer', data);
export const deleteCustomer = (data: any) => axiosInstance.post<ApiResponse>('user/customer/delete_customer', data);
export const getCustomerDetails = (data: any) => axiosInstance.post<ApiResponse>('user/customer/get_customer_details', data);
export const blockUnblockCustomer = (data: any) => axiosInstance.post<ApiResponse>('user/customer/block_unblock_customer', data);
export const generatePresignedUrl  = (data: any) => axiosInstance.post<ApiResponse>('user/customer/generate_presigned_url', data);

export const getSubAdmins = (data: any) => axiosInstance.post<ApiResponse>('user/subadmin/subadmin_list', data);
export const addSubAdmin = (data: any) => axiosInstance.post<ApiResponse>('user/subadmin/add_subadmin', data);
export const editSubAdmin = (data: any) => axiosInstance.put<ApiResponse>('user/subadmin/edit_subadmin', data);
export const deleteSubAdmin = (data: any) => axiosInstance.post<ApiResponse>('user/subadmin/delete_subadmin', data);
export const getSubAdminDetails = (data: any) => axiosInstance.post<ApiResponse>('user/subadmin/get_subadmin_details', data);
export const blockUnblockSubAdmin = (data: any) => axiosInstance.post<ApiResponse>('user/subadmin/block_unblock_subadmin', data);
export const getSubAdminModules = (data: any) => axiosInstance.get<ApiResponse>('user/subadmin/subadmin_module', data);

export const getTransactions = (data: any) => axiosInstance.post<ApiResponse>('user/transaction/transaction_list', data);
export const addTransaction = (data: any) => axiosInstance.post<ApiResponse>('user/transaction/add_transaction', data);
export const editTransaction = (data: any) => axiosInstance.put<ApiResponse>('user/transaction/edit_transaction', data);
export const deleteTransaction = (data: any) => axiosInstance.post<ApiResponse>('user/transaction/delete_transaction', data);
export const getTransactionDetails = (data: any) => axiosInstance.post<ApiResponse>('user/transaction/get_transaction_details', data);

export const getRedemptionRequests = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/redemption_request_list', data);
export const addRedemptionRequest = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/add_redemption_request', data);
export const editRedemptionRequest = (data: any) => axiosInstance.put<ApiResponse>('user/redemption/edit_redemption_request', data);
export const deleteRedemptionRequest = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/delete_redemption_request', data);
export const getRedemptionRequestDetails = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/get_redemption_request_details', data);
export const changeRedemptionRequestStatus = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/change_redemption_request_status', data);


export const getRedemptions = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/redemption_list', data);
export const addRedemption = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/add_redemption', data);
export const deleteRedemption = (data: any) => axiosInstance.post<ApiResponse>('user/redemption/delete_redemption', data);

export const dashboardCounts = (data: any) => axiosInstance.post<ApiResponse>('user/dashboard/counts', data);

export const setting = {
    getSetting: (data: any) => axiosInstance.get('user/dashboard/get_settings', data),
    editSetting: (data: any) => axiosInstance.put('user/dashboard/update_settings', data),
};

export const post = {
    getPosts: (data: any) => axiosInstance.post<ApiResponse>('user/post/post_list', data),
    createPost: (data: any) => axiosInstance.post<ApiResponse>('user/post/add_post', data),
    editPost: (data: any) => axiosInstance.put<ApiResponse>(`user/post/edit_post`, data),
    deletePost: (data: any) => axiosInstance.post<ApiResponse>(`user/post/delete_post`, data),
    applyJob: (data: any) => axiosInstance.post<ApiResponse>(`user/post/apply_post`, data),
    getPostDetails: (data: any) => axiosInstance.post<ApiResponse>(`user/post/get_post_details`, data),
    blockUnblockPost: (data: any) => axiosInstance.post<ApiResponse>(`user/post/block_unblock_post`, data),
};