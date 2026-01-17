import { useQuery } from "@tanstack/react-query";

interface ApiResponse<T = any> {
    code: number;
    message: string;
    data: T;
}

interface UseListQueryProps<TParams, TData> {
    key: string;
    apiFn: (params: TParams) => Promise<ApiResponse<TData>>;
    params: TParams;
    enabled?: boolean;
    staleTime?: number;
}

export function useListQuery<TParams, TData>({
    key,
    apiFn,
    params,
    enabled = true,
    staleTime = 60 * 1000,
}: UseListQueryProps<TParams, TData>) {
    return useQuery<ApiResponse<TData>>({
        queryKey: [key, params],
        queryFn: () => apiFn(params),
        enabled,
        staleTime,
        // keepPreviousData: true,
    });
}
