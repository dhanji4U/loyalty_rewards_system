import React, { createContext, useState, useContext, useEffect, useMemo, useCallback, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../api/apiService';
import { ErrorAlert, removeSessionStorageData, setSessionStorageData, SuccessAlert } from '../config/common';
import { queryClient } from '../utils/reactQuery';

// Define login credentials type
interface LoginCredentials {
    email: string;
    password: string;
}

// Define the AuthContext shape
interface AuthContextType {
    isAuthenticated: boolean;
    userToken: string | null;
    userDetails: UserDetails | null;
    fetchUserDetails: () => Promise<void>;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    simpleLogout: () => Promise<void>;
}

interface UserDetails {
    _id: string;
    user_seq_id: number;
    name: string;
    email: string;
    password: string;
    country_code: string;
    phone: string;
    profile_image: string;
    otp_code: string;
    otp_verify: "Unverified" | "Verified" | "None";
    verify_time?: Date;
    login_type: "S" | "G" | "F" | "A";
    forgot_password_token?: string;
    login_status?: "Online" | "Offline";
    last_login?: string;
    address?: string;
    latitude?: string;
    longitude?: string;
    token?: string;
    total_enquiry?: number;
    is_active: number;
    is_deleted: number;
    created_at?: Date;
    updated_at?: Date;
    experience: { technology: string; years: number }[];
    skills: string[];
}

// Create the AuthContext
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use the AuthContext
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);

    if (!context) {
        console.error("useAuth must be used within an AuthProvider");
        return { isAuthenticated: false, userToken: null, userDetails: null, fetchUserDetails: async () => { }, login: async () => { }, logout: async () => { }, simpleLogout: async () => { } };
    }

    return context;
};

// Define AuthProvider props
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    
    const navigate = useNavigate();
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [userToken, setUserToken] = useState<string | null>(null);
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);

    // Sync authentication state on mount
    useEffect(() => {
        const token = sessionStorage.getItem("AdminToken");

        if (token) {
            console.log("[AuthProvider] Token found in sessionStorage:", token);
            setUserToken(token);
            setIsAuthenticated(true);
        } else {
            console.log("[AuthProvider] No token found in sessionStorage.");
        }
    }, []);

    // Fetch user details if token exists
    const fetchUserDetails = useCallback(async () => {
        if (userToken) {
            try {
                // Assuming you have an API endpoint to fetch user details
                const response: any = await auth.userDetails({});
                if (response?.code === 1) {
                    setUserDetails(response.data);
                } else {
                    ErrorAlert(response.message || "Failed to fetch user details.");
                }
            } catch (error) {
                console.error("[AuthProvider] Error fetching user details:", error);
                ErrorAlert("An error occurred while fetching user details.");
            }
        }
    }, [userToken]);

    useEffect(() => {
        if (userToken) {
            fetchUserDetails();
        }
    }, [userToken, fetchUserDetails]);

    // Login function
    const login = useCallback(async (data: LoginCredentials): Promise<void> => {
        try {

            const response: any = await auth.userLogin(data); // Call API
            // const response: ApiResponse = apiResponse; // Extract response data

            if (response?.code === 1) {

                setSessionStorageData(response.data); // Save token securely
                setUserToken(response.data.token);
                setIsAuthenticated(true);

                SuccessAlert(response.message);

                queryClient.setQueryData(['userDetails'], response); 
                // navigate('/dashboard');
            } else {
                ErrorAlert(response.message || "Login failed.");
            }
        } catch (error) {
            console.error("[AuthProvider] Login error:", error);
            ErrorAlert("An error occurred during login.");
        }
    }, [navigate]);

    // Logout function
    const logout = useCallback(async (): Promise<void> => {
        try {

            const response: any = await auth.userLogout({});

            if (response?.code === 1) {
                removeSessionStorageData();
                setIsAuthenticated(false);
                setUserToken(null);

                SuccessAlert(response.message);
                navigate('/login');
            } else {
                ErrorAlert(response.message || "Logout failed.");
            }
        } catch (error) {
            ErrorAlert("An error occurred during logout.");
        }
    }, [navigate]);

    // Logout function
    const simpleLogout = useCallback(async (): Promise<void> => {
        try {

            // const response: any = await auth.userLogout({});

            // if (response?.code === 1) {
            removeSessionStorageData();
            setIsAuthenticated(false);
            setUserToken(null);

            SuccessAlert('You have been logged in on another device. Please sign in again or reset your password immediately if you did not log in elsewhere');
            navigate('/login');
            // } else {
            //     ErrorAlert(response.message || "Logout failed.");
            // }
        } catch (error) {
            ErrorAlert("An error occurred during logout.");
        }
    }, [navigate]);

    // Memoized context value
    const contextValue = useMemo(() => ({ isAuthenticated, userToken, userDetails, fetchUserDetails, login, logout, simpleLogout }), [isAuthenticated, userToken, userDetails, fetchUserDetails, login, logout, simpleLogout]);

    return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};