import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import AsyncSelect from "react-select/async";
import { useQuery } from "@tanstack/react-query";

import { editRedemptionRequest, getCustomerDetails, getCustomers, getRedemptionRequestDetails } from "../../api/apiService";
import { queryClient } from "../../utils/reactQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { useListQuery } from "../../hooks/useListQuery";

// Interface for Customer returned by API
interface Customer {
    id: number;
    name: string;
}

// API response interface for paginated customers
interface ApiResponse {
    items: Customer[];
    totalCount: number;
    currentRowCount: number;
}

type FormData = {
    redemption_request_id: number
    customer: Customer;
    requested_by_id: number;
    petrol_pump_id: number;
    points_requested: number;
    reward_type?: string; // e.g., 'Cashback', 'Coupon' (optional)
};

type CustomerOption = {
    value: number;
    label: string;
    current_balance: number;
};

const EditRedemptionRequest: React.FC = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const redemptionRequestId = id ? Number(atob(id)) : NaN;

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [options, setOptions] = useState<{ value: number; label: string }[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [userPoints, setUserPoints] = useState(0);


    const { mutate: updateRedemptionRequestMutate, isPending } = useApiMutation(editRedemptionRequest, {
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["redemptionRequestList"] });
            setTimeout(() => navigate(-1), 1000);
        },
    });

    const validationSchema = yup.object().shape({
        customer: yup.object().required("Customer is required"),
        points_requested: yup
            .number()
            .typeError("Points must be a number")
            .positive("Points must be greater than 0")
            .required("Points are required")
            .max(userPoints, `Points requested cannot exceed user's available points (${userPoints})`),
        reward_type: yup.string().required("Reward type is required"),
    });

    const formOptions = { resolver: yupResolver(validationSchema) };
    const { register, handleSubmit, reset, control, formState: { errors }, } = useForm(formOptions);

    // Fetch redemptionRequest details
    const { data: redemptionRequestData, isLoading: isRedemptionRequestLoading } = useQuery({
        queryKey: ["redemptionRequest", redemptionRequestId],
        queryFn: () => getRedemptionRequestDetails({ redemption_request_id: redemptionRequestId }),
        enabled: !!redemptionRequestId,
    });

    const [customerId, setCustomerId] = useState<number | null>(null);

    useEffect(() => {
        if (redemptionRequestData?.code === 1) {
            const redemptionRequest = redemptionRequestData.data;
            setCustomerId(redemptionRequest.customer_id);
        }
    }, [redemptionRequestData]);

    const { data: customerData, isLoading: isCustomerLoading } = useQuery({
        queryKey: ["customer", customerId],
        queryFn: () => getCustomerDetails({ customer_id: customerId }),
        enabled: !!customerId,
    });

    useEffect(() => {
        if (redemptionRequestData?.code === 1 && customerData?.code === 1) {
            const redemptionRequest: any = redemptionRequestData.data;
            const customer: any = customerData.data;

            reset({
                points_requested: redemptionRequest.points_requested,
                reward_type: redemptionRequest.reward_type,
                customer: {
                    value: customer.id,
                    label: customer.name,
                },
            });
        }
    }, [redemptionRequestData, customerData, reset]);

    const getCustomersData = (params: any) => getCustomers(params).then(res => res.data);

    const { data: apiResponse, isLoading } = useListQuery<any, {
        items: any[];
        totalCount: number;
        currentRowCount: number;
    }>({
        key: "customerList",
        apiFn: getCustomersData,
        params: {
            page: page,
            skip: (page - 1) * 10,
            limit: 10,
            search: search,
        },
    });

    // When API response changes, update options and hasMore
    useEffect(() => {
        if (!apiResponse) return;

        const newOptions = apiResponse?.items?.map((item) => ({
            value: item.id,
            label: item.name,
        }));

        if (page === 1) {
            setOptions(newOptions);
        } else {
            setOptions((prev) => [...prev, ...newOptions]);
        }

        setHasMore(apiResponse.currentRowCount + (page - 1) * 10 < apiResponse.totalCount);
    }, [apiResponse, page]);

    // Handler for react-select input change (search)
    const handleInputChange = (inputValue: string) => {
        setSearch(inputValue);
        setPage(1);
        return inputValue;
    };

    // Load more on scroll bottom
    const handleMenuScrollToBottom = () => {
        if (hasMore && !isLoading) {
            setPage((prev) => prev + 1);
        }
    };

    // Submit handler
    const onSubmit = (data: any) => {

        const payload = {
            redemption_request_id: redemptionRequestData?.data?.id,
            customer_id: data.customer?.value,
            requested_by_id: Number(sessionStorage.getItem('AdminID')),
            petrol_pump_id: 1,
            points_requested: data.points_requested,
            reward_type: data.reward_type, // e.g., 'Cashback', 'Coupon'
        };

        updateRedemptionRequestMutate(payload);
    };

    return (
        <>
            <div className="content-page">
                <div className="content">

                    <div className="container-fluid">

                        <div className="row">
                            <div className="col-12">
                                <div className="page-title-box">
                                    <div className="page-title-right">
                                        <ol className="breadcrumb m-0">
                                            <li className="breadcrumb-item"><Link to='/dashboard'>Dashboard</Link></li>
                                            <li className="breadcrumb-item active"><Link to='/redemptionRequest'>Redemption Requests</Link></li>
                                            <li className="breadcrumb-item active">Edit Redemption Request</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Edit Redemption Request</h4>
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-12">
                                <div className="card">

                                    <div className="card-body">

                                        <div className="row">

                                            <form onSubmit={handleSubmit(onSubmit)}>

                                                <div className="row">

                                                    <div className="col-lg-6 mb-3">
                                                        <label className="form-label">Customer</label>
                                                        <Controller
                                                            name="customer"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <AsyncSelect
                                                                    {...field}
                                                                    cacheOptions
                                                                    defaultOptions={options}
                                                                    loadOptions={() => options} // controlled by useEffect + state
                                                                    onInputChange={handleInputChange}
                                                                    onMenuScrollToBottom={handleMenuScrollToBottom}
                                                                    isLoading={isLoading}
                                                                    placeholder="Select customer"
                                                                    onChange={(selected: CustomerOption) => {
                                                                        field.onChange(selected);
                                                                        setUserPoints(selected?.current_balance || 0);
                                                                    }}
                                                                />
                                                            )}
                                                        />
                                                        <span className="validation_error">{errors.customer?.message}</span>
                                                    </div>

                                                    {/* User Points Balance (Display only) */}
                                                    <div className="col-lg-6 mb-3">
                                                        <label className="form-label">User Points Balance</label>
                                                        <input type="number" className="form-control" value={userPoints || 0} disabled />
                                                    </div>

                                                    {/* Requested Points */}
                                                    <div className="col-lg-6 mb-3">
                                                        <label className="form-label">Requested Points</label>
                                                        <input type="number" step="any" min={1} max={userPoints} placeholder="Enter requested points" className="form-control" {...register("points_requested")} />
                                                        <span className="validation_error">{errors.points_requested?.message}</span>
                                                    </div>

                                                    {/* Reward Type */}
                                                    <div className="col-lg-6 mb-3">
                                                        <label className="form-label">Reward Type</label>
                                                        <select className="form-control" {...register("reward_type")}>
                                                            <option value="">Select Reward Type</option>
                                                            <option value="Cashback">Cashback</option>
                                                            <option value="Coupon">Coupon</option>
                                                        </select>
                                                        <span className="validation_error">{errors.reward_type?.message}</span>
                                                    </div>
                                                </div>

                                                <div className="row mt-3">
                                                    <div className="col-lg-6 offset-md-5">
                                                        <button type="submit" className="btn btn-raised btn-custom waves-effect me-2">
                                                            Update
                                                        </button>
                                                        <button type="button" className="btn btn-cancel waves-effect waves-light" onClick={() => navigate(-1)}>
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div >
            </div >
        </>
    )
}

export default EditRedemptionRequest;