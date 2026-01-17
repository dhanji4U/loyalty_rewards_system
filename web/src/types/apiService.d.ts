    export interface LoginData {
      email: string;
      password: string;
    }
  
    export interface ChangePasswordData {
      oldPassword: string;
      newPassword: string;
    }
  
    export interface UserDetailsResponse {
      id: number;
      name: string;
      email: string;
      role: string;
    }
  
    export interface EditProfileData {
      name?: string;
      email?: string;
      phone?: string;
    }
  
    export interface ForgotPasswordData {
      email: string;
    }
  
    export interface ResetPasswordData {
      token: string;
      newPassword: string;
    }
  
    export interface OTPVerificationData {
      email: string;
      otp: string;
    }
  
    export interface OTPResendData {
      email: string;
    }
  