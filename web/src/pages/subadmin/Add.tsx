import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { ErrorAlert } from "../../config/common";
import { yupResolver } from "@hookform/resolvers/yup";

import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { useApiMutation } from "../../hooks/useApiMutation";
import { addSubAdmin, generatePresignedUrl, getSubAdminModules } from "../../api/apiService";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../utils/reactQuery";
import axios from "axios";

const AddSubAdmin: React.FC = () => {

    const navigate = useNavigate();
    const [imagePreview, setImagePreview] = useState<string>('/assets/images/default.png');
    const [phone, setPhone] = useState<string>();
    const [dialCode, setDialCode] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const actions = ["view", "add", "edit", "delete"];

    // Fetch sub admin modules
    const { data: subAdminModules, isLoading } = useQuery({
        queryKey: ["sub-admin-modules"],
        queryFn: () => getSubAdminModules({}),
    });

    console.log(subAdminModules, "subAdminModules");
    

    type FormData = {
        name: string;
        email: string;
        country_code?: string;
        phone?: string;
        profile_image?: any;
        permissions?: {
            [key: string]: {
                view?: boolean;
                add?: boolean;
                edit?: boolean;
                delete?: boolean;
            };
        };
    };


    const validationSchema = yup.object().shape({
        name: yup.string().required('Name is required'),
        email: yup.string().email('Invalid email').required('Email is required'),
        password: yup.string().required('Password is required'),
        // phone: yup.string().required('Phone number is required'),
        profile_image: yup.mixed()
            .test('fileSize', 'Image must be less than 2MB', (value: any) => {
                return value && value[0] && value[0].size <= 2 * 1024 * 1024;
            })
            .test('fileType', 'Only jpg, jpeg, or png allowed', (value: any) => {
                return value && value[0] && ['image/jpeg', 'image/jpg', 'image/png'].includes(value[0].type);
            })
            .required('Profile image is required'),
        permissions: yup
            .object()
            .test('at-least-one', 'At least one permission is required', (value) => {
                if (!value) return false;
                return Object.values(value).some((module: any) => {
                    return typeof module === 'object' && Object.values(module).some((perm) => perm === true);
                });
            }),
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
                    folder: "admin",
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
            data.profile_image = 'default.png';
        }

        data.country_code = dialCode;
        data.phone = phone;
        data.petrol_pump_id = 1;
        createSubAdmin(data);
    };

    const { mutate: createSubAdmin, isPending } = useApiMutation(addSubAdmin, {
        successMessage: "Subadmin added successfully",
        onSuccessCallback: () => {
            // Invalidate or refetch your "subadminList" query key
            queryClient.invalidateQueries(['subAdminList']);

            setTimeout(() => navigate(-1), 1000);
        },
    });

    const disabledPermissions = {
        transactions: ['view', 'edit'], // disable actions
        redemption_request: ['view', 'edit'], // disable actions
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
                                            <li className="breadcrumb-item active"><Link to='/sub-admin'>SubAdmins</Link></li>
                                            <li className="breadcrumb-item active">Add Sub Admin</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Add Sub Admin</h4>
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
                                                        <input type="text" id="name" className="form-control" placeholder="Enter name" {...register('name')} />
                                                        <span className="validation_error">{errors.name?.message}</span>
                                                    </div>

                                                    <div className="col-lg-6 mb-3">
                                                        <label htmlFor="email" className="form-label">Email</label>
                                                        <input type="email" id="email" className="form-control" placeholder="Enter email" {...register('email')} />
                                                        <span className="validation_error">{errors.email?.message}</span>
                                                    </div>

                                                    <div className="col-lg-6 mb-3">
                                                        <label htmlFor="password" className="form-label">Password</label>
                                                        <div className="input-group input-group-merge">
                                                            <input type={showPassword ? 'text' : 'password'} id="password" className="form-control" defaultValue={Math.random().toString(36).slice(-10)} placeholder="Enter password" {...register('password')} />
                                                            <button type='button' className={`input-group-text ${showPassword ? 'show-password' : ''}`} data-password={showPassword} onClick={() => setShowPassword(!showPassword)}>
                                                                <span className="password-eye"></span>
                                                            </button>
                                                        </div>
                                                        <span className="validation_error">{errors.password?.message}</span>
                                                    </div>


                                                    <div className="col-lg-6 mb-3">
                                                        <label htmlFor="phone" className="form-label">Phone</label>

                                                        <PhoneInput
                                                            defaultCountry="in"
                                                            forceDialCode={true}
                                                            inputClassName='form-control'
                                                            disableDialCodeAndPrefix={true}
                                                            hideDropdown={true}
                                                            placeholder="Enter phone"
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
                                                            onChange={(value, metadata) => {
                                                                const code = `+${metadata.country.dialCode}`;
                                                                const pureNumber = value.replace(code, '');

                                                                setDialCode(code);
                                                                setPhone(pureNumber);
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="col-12 col-lg-12 mb-4">
                                                        <label className="form-label fw-bold">Permissions</label>

                                                        <div className="table-responsive">
                                                            <table className="table table-bordered text-center">
                                                                <thead>
                                                                    <tr>
                                                                        <th>Module</th>
                                                                        {actions.map((action) => (
                                                                            <th key={action}>{action.toUpperCase()}</th>
                                                                        ))}
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {subAdminModules?.data?.map((module) => (
                                                                        <tr key={module.key}>
                                                                            <td>{module.name}</td>
                                                                            {actions.map((action) => (
                                                                                <td key={action}>
                                                                                    <input
                                                                                        type="checkbox"
                                                                                        disabled={disabledPermissions[module.key]?.includes(action)}
                                                                                        {...register(`permissions.${module.key}.${action}`)}
                                                                                    />
                                                                                </td>
                                                                            ))}
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                            <span className="validation_error">{errors.permissions?.root?.message}</span>
                                                        </div>
                                                    </div>


                                                    {/* <div className="col-lg-6 mb-3">
                                                        <label htmlFor="phone" className="form-label">Phone</label>
                                                        <input type="text" id="phone" className="form-control" {...register('phone')} />
                                                        <span className="validation_error">{errors.phone?.message}</span>
                                                    </div> */}
                                                </div>

                                                <div className="row mt-3">
                                                    <div className="col-lg-6 offset-md-5">
                                                        <button type="submit" className="btn btn-raised btn-custom waves-effect me-2">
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

export default AddSubAdmin;