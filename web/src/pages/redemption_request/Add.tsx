import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import AsyncSelect from "react-select/async";
import { Link, useNavigate } from "react-router-dom";
import { queryClient } from "../../utils/reactQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { getCustomers, addRedemptionRequest } from "../../api/apiService";
import { useListQuery } from "../../hooks/useListQuery";

// Interface for Customer returned by API
interface Customer {
    id: number;
    name: string;
}

type FormData = {
    customer: Customer;
    requested_by_id: number;
    petrol_pump_id: number;
    points_requested: number;
    amount_redeemed: number; // Amount in ₹,
    reward_type?: string; // e.g., 'Cashback', 'Coupon' (optional)
};

type CustomerOption = {
    value: number;
    label: string;
    current_balance: number;
};

const AddRedemptionRequest: React.FC = () => {
    const navigate = useNavigate();

    // Form setup

    // For customers loading and pagination/search
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [options, setOptions] = useState<{ value: number; label: string, current_balance: number }[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [userPoints, setUserPoints] = useState(0);
    const [redeemAmount, setRedeemAmount] = useState(0);

    // Validation schema for your form
    const schema = yup.object().shape({
        customer: yup.object().required("Customer is required"),
        points_requested: yup
            .number()
            .typeError("Points must be a number")
            .positive("Points must be greater than 0")
            .required("Points are required")
            .max(userPoints, `Points requested cannot exceed user's available points (${userPoints})`),
        reward_type: yup.string().required("Reward type is required"),
    });

    const { control, register, handleSubmit, formState: { errors }, } = useForm<FormData>({ resolver: yupResolver(schema), });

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
            label: item.country_code + item.phone + ' (' + item.name + ')',
            current_balance: item.current_balance,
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

    // Mutation for adding transaction
    const { mutate: createRedemptionRequest, isPending } = useApiMutation(addRedemptionRequest, {
        successMessage: "Redemption request added successfully",
        onSuccessCallback: () => {
            queryClient.invalidateQueries(["redemptionRequestList"]);
            setTimeout(() => navigate(-1), 1000);
        },
    });

    // Submit handler
    const onSubmit = (data: FormData) => {

        const payload = {
            customer_id: data.customer?.value,
            requested_by_id: Number(sessionStorage.getItem('AdminID')),
            petrol_pump_id: 1,
            points_requested: data.points_requested,
            amount_redeemed: redeemAmount.toFixed(2),
            reward_type: data.reward_type, // e.g., 'Cashback', 'Coupon'
        };

        createRedemptionRequest(payload);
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
                                            <li className="breadcrumb-item active"><Link to='/transaction'>Redemption Requests</Link></li>
                                            <li className="breadcrumb-item active">Add Redemption Request</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Add Redemption Request</h4>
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
                                                                    loadOptions={async (inputValue) => {
                                                                        const res = await getCustomers({
                                                                            page: 1,
                                                                            skip: 0,
                                                                            limit: 10,
                                                                            search: inputValue,
                                                                        });
                                                                        return res?.data?.items.map((item) => ({
                                                                            value: item.id,
                                                                            label: item.country_code + item.phone + ' (' + item.name + ')',
                                                                        }));
                                                                    }}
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

                                                    {/* Requested Points */}
                                                    <div className="col-lg-3 mb-3">
                                                        <label className="form-label">Requested Points</label>
                                                        <input type="number" step="any" min={1} max={userPoints} className="form-control" {...register("points_requested", {
                                                            onChange: (e) => {
                                                                const val = parseFloat(e.target.value);
                                                                setRedeemAmount(isNaN(val) ? 0 : val / 100);
                                                            },
                                                        })} placeholder="Enter requested points" />
                                                        <span className="validation_error">{errors.points_requested?.message}</span>
                                                    </div>

                                                    <div className="col-lg-3 mb-3">
                                                        <label className="form-label">Amount (in ₹)</label>
                                                        <input type="text" className="form-control" value={`₹ ${redeemAmount.toFixed(2)}`} disabled />
                                                    </div>
                                                </div>

                                                <div className="row mt-3">
                                                    <div className="col-lg-6 offset-md-5">
                                                        <button type="submit" className="btn btn-raised btn-custom waves-effect me-2" disabled={isPending}>
                                                            Submit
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

export default AddRedemptionRequest;