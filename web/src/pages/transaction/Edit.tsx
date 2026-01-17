import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import AsyncSelect from "react-select/async";
import { useQuery } from "@tanstack/react-query";

import { editTransaction, getCustomerDetails, getCustomers, getTransactionDetails } from "../../api/apiService";
import { queryClient } from "../../utils/reactQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { useListQuery } from "../../hooks/useListQuery";

// Interface for Transaction returned by API
interface Transaction {
    id: number;
    name: string;
}

type FormData = {
    customer: Transaction;
    admin_id: number;
    petrol_pump_id: number;
    amount: number;
    fuel_type: string;
};

const EditTransaction: React.FC = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const transactionId = id ? Number(atob(id)) : NaN;

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [options, setOptions] = useState<{ value: number; label: string }[]>([]);
    const [hasMore, setHasMore] = useState(true);

    const { mutate: updateTransactionMutate, isPending } = useApiMutation(editTransaction, {
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["transactionList"] });
            setTimeout(() => navigate(-1), 1000);
        },
    });

    const validationSchema = yup.object().shape({
        customer: yup.object().required("Transaction is required"),
        amount: yup.number().typeError("Amount must be a number").positive("Amount must be positive").required("Amount is required"),
        fuel_type: yup.string().required("Fuel type is required"),
    });

    const formOptions = { resolver: yupResolver(validationSchema) };
    const { register, handleSubmit, reset, control, formState: { errors }, } = useForm(formOptions);

    // Fetch transaction details
    const { data: transactionData, isLoading: isTransactionLoading } = useQuery({
        queryKey: ["transaction", transactionId],
        queryFn: () => getTransactionDetails({ transaction_id: transactionId }),
        enabled: !!transactionId,
    });

    const [customerId, setCustomerId] = useState<number | null>(null);

    useEffect(() => {
        if (transactionData?.code === 1) {
            const transaction = transactionData.data;
            setCustomerId(transaction.customer_id);
        }
    }, [transactionData]);

    const { data: customerData, isLoading: isCustomerLoading } = useQuery({
        queryKey: ["customer", customerId],
        queryFn: () => getCustomerDetails({ customer_id: customerId }),
        enabled: !!customerId,
    });

    useEffect(() => {
        if (transactionData?.code === 1 && customerData?.code === 1) {
            const transaction = transactionData.data;
            const customer = customerData.data;

            reset({
                amount: transaction.amount,
                fuel_type: transaction.fuel_type,
                customer: {
                    value: customer.id,
                    label: customer.country_code + customer.phone + ' (' + customer.name + ')',
                },
            });
        }
    }, [transactionData, customerData, reset]);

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

    const onSubmit = (data: any) => {
        data.transaction_id = transactionData?.data?.id;
        data.customer_id = data.customer?.value;
        data.admin_id = Number(sessionStorage.getItem('AdminID'));
        data.petrol_pump_id = 1;
        updateTransactionMutate(data); // Triggers mutation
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
                                            <li className="breadcrumb-item active"><Link to='/transaction'>Transactions</Link></li>
                                            <li className="breadcrumb-item active">Edit Transaction</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Edit Transaction</h4>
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
                                                                        return res.data.items.map((item) => ({
                                                                            value: item.id,
                                                                            label: item.country_code + item.phone + ' (' + item.name + ')',
                                                                        }));
                                                                    }}
                                                                    onInputChange={handleInputChange}
                                                                    onMenuScrollToBottom={handleMenuScrollToBottom}
                                                                    isLoading={isLoading}
                                                                    placeholder="Select customer"
                                                                />
                                                            )}
                                                        />
                                                        <span className="validation_error">{errors.customer?.message}</span>
                                                    </div>

                                                    <div className="col-lg-6 mb-3">
                                                        <label className="form-label">Amount</label>
                                                        <input type="number" step="any" className="form-control" {...register("amount")} />
                                                        <span className="validation_error">{errors.amount?.message}</span>
                                                    </div>

                                                    <div className="col-lg-6 mb-3">
                                                        <label className="form-label">Fuel Type</label>
                                                        <select className="form-control" {...register("fuel_type")}>
                                                            <option value="">Select Fuel Type</option>
                                                            <option value="PETROL">Petrol</option>
                                                            <option value="DIESEL">Diesel</option>
                                                            <option value="CNG">CNG</option>
                                                        </select>
                                                        <span className="validation_error">{errors.fuel_type?.message}</span>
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

export default EditTransaction;