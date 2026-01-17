import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { useApiMutation } from "../../hooks/useApiMutation";
import { addCustomer, generatePresignedUrl } from "../../api/apiService";
import { queryClient } from "../../utils/reactQuery";

const AddCustomer: React.FC = () => {

    const navigate = useNavigate();
    const [imagePreview, setImagePreview] = useState<string>('/assets/images/default.png');
    const [phone, setPhone] = useState<string>();
    const [dialCode, setDialCode] = useState('');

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
        // phone: yup.string().required('Phone number is required'),
        // profile_image: yup.mixed()
        //     .test('fileSize', 'Image must be less than 2MB', (value: any) => {
        //         return value && value[0] && value[0].size <= 2 * 1024 * 1024;
        //     })
        //     .test('fileType', 'Only jpg, jpeg, or png allowed', (value: any) => {
        //         return value && value[0] && ['image/jpeg', 'image/jpg', 'image/png'].includes(value[0].type);
        //     }),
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
    const { register, handleSubmit, formState: { errors }, } = useForm(formOptions);

    const onSubmit = async (data: any) => {

        if (data.profile_image && data.profile_image[0]) {

            const file = data.profile_image[0];

            try {

                // Step 1: Get pre-signed URL from your backend
                const presignedUrl = await generatePresignedUrl({
                    fileName: file.name,
                    fileType: file.type,
                    folder: "customer",
                });

                const uploadURL = presignedUrl?.data?.uploadURL;
                const key = presignedUrl?.data?.key;

                if (!uploadURL || !key) {
                    console.error("Failed to get upload URL or key");
                    return;
                }

                // Step 2: Upload image to S3
                await axios.put(uploadURL, file, {
                    headers: {
                        'Content-Type': file.type,
                    }
                });

                // Step 3: Set the S3 key as profile_image in payload
                data.profile_image = key;

            } catch (error) {
                console.error("Image upload failed:", error);
                return;
            }
        } else {
            data.profile_image = 'default.png';
        }

        data.country_code = dialCode;
        data.phone = phone;
        // delete data.profile_image
        createCustomer(data); // Triggers mutation
    };

    const { mutate: createCustomer, isPending } = useApiMutation(addCustomer, {
        successMessage: "Customer added successfully",
        onSuccessCallback: () => {
            // Invalidate or refetch your "customerList" query key
            queryClient.invalidateQueries(['customerList']);

            setTimeout(() => navigate(-1), 1000);
        },
    });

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
                                            <li className="breadcrumb-item active">Add Customer</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Add Customer</h4>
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
                                                        <input type="email" id="email" className="form-control" {...register('email')} placeholder="Enter email" />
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
                                                        {/* <label htmlFor="country_code" className="form-label">Country Code</label>
                                                        <select id="country_code" className="form-control" {...register('country_code')}>
                                                            <option value="">Select</option>
                                                            <option value="+91">+91 (India)</option>
                                                            <option value="+1">+1 (USA)</option>
                                                            <option value="+44">+44 (UK)</option>
                                                            <option value="+61">+61 (Australia)</option>
                                                        </select> */}
                                                        {/* <span className="validation_error">{errors.phone?.message}</span> */}
                                                    </div>

                                                    {/* <div className="col-lg-6 mb-3">
                                                        <label htmlFor="phone" className="form-label">Phone</label>
                                                        <input type="text" id="phone" className="form-control" {...register('phone')} />
                                                        <span className="validation_error">{errors.phone?.message}</span>
                                                    </div> */}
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

export default AddCustomer;