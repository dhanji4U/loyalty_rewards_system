// /src/hooks/useAxiosInterceptor.ts
import { useEffect } from "react";
import axios, { AxiosResponse, InternalAxiosRequestConfig, AxiosInstance } from "axios";
import { decryptData, encryptData } from "../utils/cryptoJs";
import GLOBALS from "../config/contants";
import { useAuth } from "../context/authContext";

export const axiosInstance: AxiosInstance = axios.create({
    baseURL: GLOBALS.BASE_URL,
    headers: {
        "api-key": GLOBALS.API_KEY,
        "accept-language": "en",
        "access-level": "1",
        "Content-Type": "text/plain",
    },
});

export const useAxiosInterceptor = () => {
    const { userToken, logout, simpleLogout } = useAuth();

    useEffect(() => {
        // Request Interceptor
        const reqInterceptor = axiosInstance.interceptors.request.use(
            (request: InternalAxiosRequestConfig) => {
                console.log("Request data", request.data);

                request.data = encryptData(request.data, true);
                request.headers = request.headers ?? {};

                if (userToken) {
                    request.headers["token"] = encryptData(userToken, false);
                }

                console.log("Final data", request.data);
                return request;
            },
            (error) => Promise.reject(new Error(error.message || String(error)))
        );

        // Response Interceptor
        const resInterceptor = axiosInstance.interceptors.response.use(
            (response: AxiosResponse) => {
                const decryptedResponse = decryptData(response.data);
                return JSON.parse(decryptedResponse);
            },
            (error) => {
                const res = error.response;
                if (res?.status === 401) {
                    if (userToken) {

                        simpleLogout();
                    }
                } else if (res && res.status === 400) {
                    return decryptData(res.data);
                } else if (res && res.status === 500) {
                    return { message: res?.statusText };
                } else {
                    return Promise.reject(new Error(error.message || String(error)));
                }
            }
        );

        // Clean up on unmount
        return () => {
            axiosInstance.interceptors.request.eject(reqInterceptor);
            axiosInstance.interceptors.response.eject(resInterceptor);
        };
    }, [userToken, logout, simpleLogout]);
};
