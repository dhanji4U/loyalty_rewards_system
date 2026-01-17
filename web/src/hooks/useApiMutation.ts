// hooks/useApiMutation.ts
import { useMutation } from "@tanstack/react-query";
import { ErrorAlert, SuccessAlert } from "../config/common";

interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

type ApiFn<TParams, TResult = any> = (params: TParams) => Promise<ApiResponse<TResult>>;

export function useApiMutation<TParams, TResult = any>(
  apiFn: ApiFn<TParams, TResult>,
  options?: {
    onSuccessCallback?: (data: ApiResponse<TResult>) => void;
    onErrorCallback?: (error: any) => void;
    successMessage?: string;
    errorMessage?: string;
  }
) {
  return useMutation({
    mutationFn: apiFn,
    onSuccess: (res) => {
      if (res.code === 1) {
        SuccessAlert(res.message || options?.successMessage || "Success");
        options?.onSuccessCallback?.(res);
      } else {
        ErrorAlert(res.message || options?.errorMessage || "Oops! Something went wrong");
      }
    },
    onError: (err: any) => {
      ErrorAlert(err?.response?.data?.message || options?.errorMessage || "Something went wrong");
      options?.onErrorCallback?.(err);
    },
  });
}
