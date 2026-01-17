import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import AsyncSelect from "react-select/async";
import { Link, useNavigate } from "react-router-dom";
import { queryClient } from "../../utils/reactQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { getCustomers, addTransaction } from "../../api/apiService";
import { useListQuery } from "../../hooks/useListQuery";

// Interface for Customer returned by API
interface Customer {
    id: number;
    name: string;
}

// Validation schema for your form
const schema = yup.object().shape({
    customer: yup.object().required("Customer is required"),
    amount: yup.number().typeError("Amount must be a number").positive("Amount must be positive").required("Amount is required"),
    fuel_type: yup.string().required("Fuel type is required"),
    fuel_quantity: yup
        .number()
        .typeError("Fuel quantity must be a number")
        .positive("Fuel quantity must be positive")
        .required("Fuel quantity is required"),
});

type FormData = {
    customer: Customer;
    admin_id: number;
    petrol_pump_id: number;
    amount: number;
    fuel_type: string;
    fuel_quantity: number;
};

const AddTransaction: React.FC = () => {
    const navigate = useNavigate();

    // Form setup
    const { control, register, watch, handleSubmit, formState: { errors }, } = useForm<FormData>({ resolver: yupResolver(schema), });

    // For customers loading and pagination/search
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [options, setOptions] = useState<{ value: number; label: string }[]>([]);
    const [hasMore, setHasMore] = useState(true);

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

    // Mutation for adding transaction
    const { mutate: createTransaction, isPending } = useApiMutation(addTransaction, {
        successMessage: "Transaction added successfully",
        onSuccessCallback: () => {
            queryClient.invalidateQueries(["transactionList"]);
            setTimeout(() => navigate(-1), 1000);
        },
    });

    // Submit handler
    const onSubmit = (data: FormData) => {
        // Prepare payload
        const payload = {
            customer_id: data.customer?.value,
            admin_id: Number(sessionStorage.getItem('AdminID')),
            petrol_pump_id: 1,
            amount: data.amount,
            fuel_type: data.fuel_type,
            fuel_quantity: data.fuel_quantity,
        };

        createTransaction(payload);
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
                                            <li className="breadcrumb-item active">Add Transaction</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Add Transaction</h4>
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-12">
                                <div className="card">

                                    <div className="card-body">

                                        <div className="row">

                                            <form id='add_customer' onSubmit={handleSubmit(onSubmit)}>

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
                                                                />
                                                            )}
                                                        />
                                                        <span className="validation_error">{errors.customer?.message}</span>
                                                    </div>

                                                    <div className="col-lg-6 mb-3">
                                                        <label className="form-label">Amount</label>
                                                        <input type="number" step="any" className="form-control" {...register("amount")} placeholder="Enter amount" />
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

                                                    <div className="col-lg-3 mb-3">
                                                        <label className="form-label">Fuel Quantity (in litres)</label>
                                                        <input type="number" step="any" className="form-control" {...register("fuel_quantity")} placeholder="Enter fuel quantity in litres" />
                                                        <span className="validation_error">{errors.fuel_quantity?.message}</span>
                                                    </div>

                                                    <div className="col-lg-3 mb-3">
                                                        <label className="form-label">Generated Points</label>
                                                        <input
                                                            type="number"
                                                            value={watch("fuel_quantity") ? watch("fuel_quantity") * 15 : 0}
                                                            className="form-control"
                                                            readOnly
                                                        />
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

export default AddTransaction;