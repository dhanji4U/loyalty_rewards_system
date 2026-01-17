import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { ErrorAlert } from "../../config/common";
import { yupResolver } from "@hookform/resolvers/yup";

import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { useQuery } from "@tanstack/react-query";
import { editCustomer, generatePresignedUrl, getCustomerDetails } from "../../api/apiService";
import { queryClient } from "../../utils/reactQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import axios from "axios";

const EditCustomer: React.FC = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const customerId = id ? Number(atob(id)) : NaN;

    const [imagePreview, setImagePreview] = useState<string>();
    const [phone, setPhone] = useState<string>();
    const [dialCode, setDialCode] = useState('');

    // Fetch customer details
    const { data: customerData, isLoading } = useQuery({
        queryKey: ["customer", customerId],
        queryFn: () => getCustomerDetails({ customer_id: customerId }),
        enabled: !!customerId,
    });

    const { mutate: updateCustomerMutate, isPending } = useApiMutation(editCustomer, {
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["customerList"] });
            setTimeout(() => navigate(-1), 1000);
        },
    });

    type FormData = {
        name: string;
        email: string;
        country_code?: string;
        phone?: string;
        profile_image?: any;
    };

    const validationSchema = yup.object().shape({
        name: yup.string().required('Name is required'),
        email: yup.string().email('Invalid email'),
        // country_code: yup.string().required('Country code is required'),
        // phone: yup.string().required('Phone number is required'),
        // profile_image: yup.mixed()
        //     .test('fileSize', 'Image must be less than 2MB', (value: any) => {
        //         return value && value[0] && value[0].size <= 2 * 1024 * 1024;
        //     })
        //     .test('fileType', 'Only jpg, jpeg, or png allowed', (value: any) => {
        //         return value && value[0] && ['image/jpeg', 'image/jpg', 'image/png'].includes(value[0].type);
        //     })
        // .required('Profile image is required'),
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (file) {
            const reader = new FileReader();
            reader.onload = function (event) {
                setImagePreview(event.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const formOptions = { resolver: yupResolver(validationSchema) };
    const { register, handleSubmit, reset, formState: { errors }, } = useForm(formOptions);


    useEffect(() => {
        if (customerData?.code === 1) {
            const customer = customerData?.data;
            setImagePreview(customer.profile_image);
            setPhone(customer.phone || "");
            setDialCode(customer.country_code || "");
            reset({
                name: customer.name,
                // email: customer.email,
            });
        }
    }, [customerData, reset]);

    const onSubmit = async (data: any) => {
        data.customer_id = customerData?.data?.id;
        data.country_code = dialCode;
        data.phone = phone;

        // Check if a new image is selected
        if (data.profile_image && data.profile_image[0]) {
            const file = data.profile_image[0];

            try {
                // Step 1: Get file extension
                const extension = file.name.split('.').pop();

                // Step 2: Generate pre-signed URL from backend
                const presignedUrlRes = await generatePresignedUrl({
                    fileName: file.name,
                    fileType: file.type,
                    folder: "customer",
                });

                const uploadURL = presignedUrlRes?.data?.uploadURL;
                const key = presignedUrlRes?.data?.key;

                // Step 3: Upload to S3
                await axios.put(uploadURL, file, {
                    headers: {
                        'Content-Type': file.type
                    }
                });

                // Step 4: Set key in payload
                data.profile_image = key;
            } catch (error) {
                console.error("Image upload failed:", error);
                // Optional: Show toast or error message
                return;
            }
        } else {
            delete data.profile_image;
        }

        // delete data.profile_image
        updateCustomerMutate(data); // Triggers mutation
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
                                            <li className="breadcrumb-item active"><Link to='/customer'>Customers</Link></li>
                                            <li className="breadcrumb-item active">Edit Customer</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Edit Customer</h4>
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

                                                    {/* Image */}
                                                    <div className="col-sm-12 mb-3 text-center">

                                                        <div className="d-flex justify-content-center mb-2">

                                                            {/* Image Preview & Upload */}
                                                            <div className="admin-profile">

                                                                <label className="-label" htmlFor="file">
                                                                    <i className="fas fa-camera"></i>
                                                                    <span>Change Image</span>
                                                                </label>

                                                                <input className='img-input' id="file" {...register('profile_image')} accept="image/*" type="file" onChange={handleImageChange} />

                                                                <img src={imagePreview} id="output" alt='Profile' width="200" className='img-thumbnail' />
                                                            </div>
                                                        </div>
                                                        <span className="validation_error">{errors.profile_image?.message}</span>
                                                    </div>

                                                    <div className="col-lg-6 mb-3">
                                                        <label htmlFor="name" className="form-label">Name</label>
                                                        <input type="text" id="name" className="form-control" {...register('name')} placeholder="Enter name" />
                                                        <span className="validation_error">{errors.name?.message}</span>
                                                    </div>

                                                    <div className="col-lg-6 mb-3">
                                                        <label htmlFor="email" className="form-label">Email</label>
                                                        <input type="email" id="email" className="form-control" {...register('email')} placeholder="Enter email" defaultValue={customerData?.data?.email} />
                                                        <span className="validation_error">{errors.email?.message}</span>
                                                    </div>


                                                    <div className="col-lg-6 mb-3">
                                                        <label htmlFor="phone" className="form-label">Phone</label>

                                                        <PhoneInput
                                                            defaultCountry="in"
                                                            forceDialCode={true}
                                                            inputClassName='form-control'
                                                            disableDialCodeAndPrefix={true}
                                                            hideDropdown={true}
                                                            countries={[
                                                                [
                                                                    "India",
                                                                    "in",
                                                                    "91",
                                                                    "..... ....."
                                                                ],
                                                            ]}
                                                            required={true}
                                                            value={phone}
                                                            placeholder="Enter phone"
                                                            onChange={(value, metadata) => {
                                                                const code = `+${metadata.country.dialCode}`;
                                                                const pureNumber = value.replace(code, '');

                                                                setDialCode(code);
                                                                setPhone(pureNumber);
                                                            }}
                                                        />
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

export default EditCustomer;