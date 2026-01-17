import React, { useEffect, useState } from 'react'
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom'
import * as Yup from 'yup';

import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';

import { useAuth } from '../../context/authContext';
import Select from 'react-select';
import { updateProfile } from '../../store/slices/authSlice';
import { ErrorAlert, setSessionStorageData } from '../../config/common';
import GLOBALS from '../../config/contants';
import { auth, generatePresignedUrl } from '../../api/apiService';
import { useApiMutation } from '../../hooks/useApiMutation';
import { queryClient } from '../../utils/reactQuery';
import { useUserDetails } from '../../hooks/useUserDetails';
import axios from 'axios';

const MyProfile: React.FC = () => {

    const navigate = useNavigate();

    const [phone, setPhone] = useState<string>();
    const [dialCode, setDialCode] = useState('');

    // const { userDetails, fetchUserDetails } = useAuth();
    const { data: userDetails, isLoading, isError } = useUserDetails();

    const { mutate: updateAdminMutate, isPending } = useApiMutation(auth.editProfile, {
        onSuccessCallback: (response) => {
            // setSessionStorageData(response.data);
            queryClient.setQueryData(['userDetails'], response); 
            setTimeout(() => navigate(-1), 1000);
        },
    });

    const validationSchema = Yup.object().shape({
        name: Yup.string()
            .required('Please enter name'),
        email: Yup.string()
            .email('Please enter a valid email address')
            .required('Please enter email'),
        // country_code: Yup.string(),
        // phone: Yup.string()
        //     .required('Please enter phone')
        //     .min(8, 'Phone number must be at least 8 digits')
        //     .max(15, 'Phone number must be at most 15 digits'),
        profile_image: Yup.mixed(),
    });

    const formOptions = { resolver: yupResolver(validationSchema) };
    const { register, handleSubmit, formState, reset, setValue, trigger } = useForm(formOptions);
    const { errors } = formState;

    const [imagePreview, setImagePreview] = useState<string>(GLOBALS.LOGO);
    // const [isValid, setIsValid] = useState<boolean | null>(null);
    // // const [number, setNumber] = useState<string | null>(null);
    // const [errorCode, setErrorCode] = useState<number | null>(null);
    // const [notice, setNotice] = useState<string | null>(null);

    useEffect(() => {
        if (userDetails) {
            const user = userDetails?.data;

            setImagePreview(user.profile_image);
            setPhone(user.phone || "");
            setDialCode(user.country_code || "");
            reset({
                name: user.name,
                email: user.email,
            });
        }
    }, [userDetails, reset]);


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

    // console.log(number, 'number');


    const onSubmit = async (data: any) => {
        data.customer_id = userDetails?.id;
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
            delete data.profile_image;
        }
        updateAdminMutate(data); // Triggers mutation
    };

    // const onSubmit = async (data: any) => {

    //     try {
    //         data.profile_image = 'default.jpg';

    //         const res = await dispatch(updateProfile(data));

    //         const response = res.payload;

    //         if (response !== null && response?.code === 1) {

    //             fetchUserDetails();

    //             setTimeout(() => {
    //                 navigate("/dashboard")
    //             }, 1000);

    //         } else {
    //             ErrorAlert(response?.message ?? 'Oops! Something went wrong');
    //         }
    //     } catch (err: any) {
    //         if (err instanceof Yup.ValidationError) {
    //             err.inner.forEach((error) => {
    //                 ErrorAlert(error.message);
    //             });
    //         } else {
    //             ErrorAlert('Error creating post');
    //         }
    //     }
    // };

    return (
        <>
            {/* ================================ Start Page Content ================================== */}
            <div className="content-page">
                <div className="content">

                    {/* Start Conten */}
                    <div className="container-fluid">

                        {/* start page title */}
                        <div className="row">
                            <div className="col-12">
                                <div className="page-title-box">
                                    <div className="page-title-right">
                                        <ol className="breadcrumb m-0">
                                            <li className="breadcrumb-item"><Link to="/dashboard">Dashboard</Link></li>
                                            <li className="breadcrumb-item active">Edit Details</li>
                                        </ol>
                                    </div>
                                    <h4 className="page-title">Edit Profile</h4>
                                </div>
                            </div>
                        </div>
                        {/* end page title */}

                        <div className="row">
                            <div className="col-12">
                                <div className="card">

                                    {/* Back Button */}
                                    <button className="button" onClick={() => navigate(-1)}>
                                        <div className="button-box">
                                            <span className="button-elem">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 40">
                                                    <path d="M46 20.038c0-.7-.3-1.5-.8-2.1l-16-17c-1.1-1-3.2-1.4-4.4-.3-1.2 1.1-1.2 3.3 0 4.4l11.3 11.9H3c-1.7 0-3 1.3-3 3s1.3 3 3 3h33.1l-11.3 11.9c-1 1-1.2 3.3 0 4.4 1.2 1.1 3.3.8 4.4-.3l16-17c.5-.5.8-1.1.8-1.9z"></path>
                                                </svg>
                                            </span>
                                            <span className="button-elem">
                                                <svg viewBox="0 0 46 40">
                                                    <path d="M46 20.038c0-.7-.3-1.5-.8-2.1l-16-17c-1.1-1-3.2-1.4-4.4-.3-1.2 1.1-1.2 3.3 0 4.4l11.3 11.9H3c-1.7 0-3 1.3-3 3s1.3 3 3 3h33.1l-11.3 11.9c-1 1-1.2 3.3 0 4.4 1.2 1.1 3.3.8 4.4-.3l16-17c.5-.5.8-1.1.8-1.9z"></path>
                                                </svg>
                                            </span>
                                        </div>
                                    </button>

                                    <div className="card-body">

                                        <form onSubmit={handleSubmit(onSubmit)}>

                                            <div className="row">

                                                {/* Image */}
                                                <div className="col-sm-12 mb-3">

                                                    <div className="d-flex justify-content-center">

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
                                                </div>

                                                <div className="col-sm-12 col-md-6 col-lg-6 mb-3">
                                                    <label htmlFor="simpleinput" className="form-label">Name</label>
                                                    <input type="text" className="form-control" id="name" placeholder="Enter name" {...register('name')} defaultValue={userDetails?.name} />
                                                    <span className="validation_error">{errors.name?.message}</span>
                                                </div>

                                                <div className="col-sm-12 col-md-6 col-lg-6 mb-3">
                                                    <label htmlFor="simpleinput" className="form-label">Email</label>
                                                    <input type="text" className="form-control" id="email" placeholder="Enter email" {...register('email')} defaultValue={userDetails?.email} />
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
                                                        onChange={(value, metadata) => {
                                                            const code = `+${metadata.country.dialCode}`;
                                                            const pureNumber = value.replace(code, '');

                                                            setDialCode(code);
                                                            setPhone(pureNumber);
                                                        }}
                                                    />
                                                </div>

                                                <div className="col-md-12 mt-3 text-center">

                                                    <button type="submit" className="btn btn-custom waves-effect waves-light mr-1">Update</button>

                                                    <button type="button" className="btn btn-cancel waves-effect waves-light" onClick={() => navigate(-1)}>Cancel</button>
                                                </div>
                                            </div>
                                            {/* end col */}
                                        </form>
                                        {/* end form */}
                                    </div>
                                    {/* end ro */}
                                </div>
                                {/* end card-body */}
                            </div>
                            {/* end card */}
                        </div>
                        {/* end col */}

                    </div>
                    {/* end row */}
                </div>
                {/* container */}
            </div >
            {/* content */}

        </>
    )
}

export default MyProfile
