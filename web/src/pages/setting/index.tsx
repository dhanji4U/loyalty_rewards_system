import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useListQuery } from '../../hooks/useListQuery';
import { ErrorAlert } from '../../config/common';
import { setting } from '../../api/apiService';
import { queryClient } from '../../utils/reactQuery';

type SettingFormData = Record<string, string>;

const Setting = () => {
    const navigate = useNavigate();

    // Fetch settings
    const { data: settingsResponse, isLoading, isError, } = useListQuery<{}, SettingFormData>({
        key: 'settings',
        apiFn: setting.getSetting,
        params: {},
    });

    const defaultValues = useMemo(() => { return settingsResponse?.data || {}; }, [settingsResponse]);

    // Dynamic validation schema
    const validationSchema = useMemo(() => {
        return Yup.object().shape(
            Object.keys(defaultValues).reduce((schema, key) => {
                schema[key] = Yup.string().required(`Please enter ${key.replace(/_/g, ' ')}`);
                return schema;
            }, {} as Record<string, Yup.StringSchema>)
        );
    }, [defaultValues]);

    const formOptions = {
        defaultValues,
        resolver: yupResolver(validationSchema),
    };

    const { register, handleSubmit, formState: { errors }, } = useForm<SettingFormData>(formOptions);

    // Submit mutation
    const editSettingMutation = useApiMutation(setting.editSetting, {
        successMessage: 'Settings updated successfully',
        onSuccessCallback: () => {
            queryClient.invalidateQueries({ queryKey: ["settings"] });
            setTimeout(() => navigate(-1), 1000);
        },
    });

    const onSubmit = (data: SettingFormData) => {
        const settingParam = Object.entries(data).map(([key, value]) => ({
            title: key,
            value,
        }));
        editSettingMutation.mutate({ settings: settingParam });
    };

    if (isLoading) return <p>Loading settings...</p>;
    if (isError || !defaultValues) {
        ErrorAlert('Failed to load settings');
        return null;
    }

    return (
        <div className="content-page">
            <div className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-12">
                            <div className="page-title-box">
                                <div className="page-title-right">
                                    <ol className="breadcrumb m-0">
                                        <li className="breadcrumb-item">
                                            <Link to="/dashboard">Dashboard</Link>
                                        </li>
                                        <li className="breadcrumb-item active">Edit Setting</li>
                                    </ol>
                                </div>
                                <h4 className="page-title">Edit Setting</h4>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-12">
                            <div className="card">
                                <div className="card-body">
                                    <form id="edit_setting" onSubmit={handleSubmit(onSubmit)}>
                                        <div className="row justify-content-center">
                                            <div className="col-lg-12">
                                                {Object.keys(defaultValues).map((field) => (
                                                    <div className="mb-3" key={field}>
                                                        <label htmlFor={field} className="form-label">
                                                            {field.replace(/_/g, ' ').toUpperCase()}
                                                        </label>
                                                        <div className="input-group input-group-merge">
                                                            <input
                                                                type="text"
                                                                id={field}
                                                                className="form-control"
                                                                placeholder={`Enter ${field.replace(/_/g, ' ')}`}
                                                                {...register(field)}
                                                            />
                                                        </div>
                                                        <span className="validation_error">
                                                            {errors[field]?.message}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="row mt-3">
                                            <div className="col-lg-6 offset-md-5">
                                                <button
                                                    type="submit"
                                                    className="btn btn-raised btn-custom waves-effect me-2"
                                                >
                                                    Submit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-cancel waves-effect waves-light"
                                                    onClick={() => navigate(-1)}
                                                >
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
        </div>
    );
};

export default Setting;