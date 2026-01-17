// /src/components/AxiosInterceptor.tsx
import React from "react";
import { useAxiosInterceptor } from "../hooks/useAxiosInterceptor";

const AxiosInterceptor: React.FC = () => {
  // This ensures interceptors are set up exactly once
  useAxiosInterceptor();
  return null;
};

export default AxiosInterceptor;
