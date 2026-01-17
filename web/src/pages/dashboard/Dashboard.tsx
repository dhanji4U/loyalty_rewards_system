import React, { useState } from 'react';
import DateRangePicker from "react-bootstrap-daterangepicker";
import "bootstrap-daterangepicker/daterangepicker.css";
import { Link } from 'react-router-dom';
import moment from 'moment';
import { CountUp } from 'use-count-up';
import GLOBALS from '../../config/contants';

// import { DateRange as DateRangePicker, RangeKeyDict } from "react-date-range";
// import "react-date-range/dist/styles.css";
// import "react-date-range/dist/theme/default.css";
// import { addDays } from "date-fns";
import { useQuery } from '@tanstack/react-query';
import { dashboardCounts } from '../../api/apiService';

interface DateRange {
    startDate: string;
    endDate: string;
}

interface DashboardCount {
    total_users: number;
    total_sub_admins: number;
    total_redemptions: number;
    total_points_redeemed: number;
}

const Dashboard: React.FC = () => {

    const [dates, setDates] = useState<DateRange>({
        startDate: '',
        endDate: ''
    });

    const params = {
        start_date: dates.startDate,
        end_date: dates.endDate
    }
    const { data: dashboardCount, isFetching, isLoading } = useQuery({
        queryKey: ['dashboardCounts', dates],
        queryFn: () => dashboardCounts({
            start_date: dates.startDate,
            end_date: dates.endDate
        }),
        // enabled: !!dates.startDate && !!dates.endDate,
        // placeholderData: (previousData) => previousData, // simulate "keepPreviousData"
    });

    const handleDateChange = (e: any, { startDate, endDate }: { startDate: moment.Moment, endDate: moment.Moment }) => {
        const newDates = {
            startDate: startDate.format("YYYY-MM-DD"),
            endDate: endDate.format("YYYY-MM-DD")
        };
        setDates(newDates);
    };

    const clearFilter = () => {
        const resetDates = {
            startDate: "",
            endDate: ""
        };
        setDates(resetDates);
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
                                        {/* <div className="d-flex align-items-center mb-3">
                                            <div className="input-group input-group-sm">
                                                <DateRangePicker
                                                    onApply={handleDateChange}
                                                    initialSettings={{
                                                        startDate: moment().subtract(6, "days").format('MM/DD/YYYY'),
                                                        endDate: moment().format('MM/DD/YYYY'),
                                                        ranges: GLOBALS.DATE_PICKER_RANGES
                                                    }}
                                                >
                                                    <input
                                                        type="text"
                                                        value={dates.startDate
                                                            ? `${moment(dates.startDate).format('MMMM DD, YYYY')} - ${moment(dates.endDate).format('MMMM DD, YYYY')}`
                                                            : 'Select Period'}
                                                        className="form-control w-15vw"
                                                        onChange={() => { }}
                                                    />
                                                </DateRangePicker>

                                                <span className="input-group-text bg-app border-app text-white">
                                                    <i className="mdi mdi-calendar-range"></i>
                                                </span>
                                            </div>
                                            <button onClick={clearFilter} className="btn btn-app btn-sm ms-2">
                                                <i className="mdi mdi-autorenew"></i>
                                            </button>
                                        </div> */}
                                    </div>
                                    <div className="page-title-left">
                                        <h4 className="page-title d-flex">Dashboard</h4>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            {/* Users Card */}
                            <div className="col-12 col-sm-6 col-md-4 col-lg-4">
                                <Link to="/customer">
                                    <div className="widget-rounded-circle card new-cards zoomInRight animated">
                                        <div className="card-body">
                                            <div className="row">
                                                <div className="col-6">
                                                    <div className="avatar-lg rounded-circle bg-soft-primary border-primary border">
                                                        <i className="fe-user font-22 avatar-title text-primary"></i>
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="text-end">
                                                        <h3 className="text-dark mt-1">
                                                            <CountUp isCounting end={dashboardCount?.data?.totalCustomers || 0} duration={2} />
                                                        </h3>
                                                        <p className="text-muted mb-1 text-truncate">Total Customers</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>

                            {/* Sub Admin Card */}
                            <div className="col-12 col-sm-6 col-md-4 col-lg-4">
                                <Link to="/sub-admin">
                                    <div className="widget-rounded-circle card new-cards zoomInRight animated">
                                        <div className="card-body">
                                            <div className="row">
                                                <div className="col-6">
                                                    <div className="avatar-lg rounded-circle bg-soft-success border-success border">
                                                        <i className="fe-user font-22 avatar-title text-success"></i>
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="text-end">
                                                        <h3 className="text-dark mt-1">
                                                            <CountUp isCounting end={dashboardCount?.data?.totalAdmins || 0} duration={2} />
                                                        </h3>
                                                        <p className="text-muted mb-1 text-truncate">Total Sub Admin</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>

                            {/* Redemptions Card */}
                            <div className="col-12 col-sm-6 col-md-4 col-lg-4">
                                <Link to="/redemption">
                                    <div className="widget-rounded-circle card new-cards zoomInRight animated">
                                        <div className="card-body">
                                            <div className="row">
                                                <div className="col-6">
                                                    <div className="avatar-lg rounded-circle bg-soft-warning border-warning border">
                                                        <i className="fe-dollar-sign font-22 avatar-title text-warning"></i>
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="text-end">
                                                        <h3 className="text-dark mt-1">
                                                            <CountUp isCounting end={dashboardCount?.data?.totalRedemptions || 0} duration={2} />
                                                        </h3>
                                                        <p className="text-muted mb-1 text-truncate">Total Redemptions</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>

                            {/* Points Redeemed Card */}
                            <div className="col-12 col-sm-6 col-md-4 col-lg-4">
                                <Link to="/transaction">
                                    <div className="widget-rounded-circle card new-cards zoomInRight animated">
                                        <div className="card-body">
                                            <div className="row">
                                                <div className="col-6">
                                                    <div className="avatar-lg rounded-circle bg-soft-danger border-danger border">
                                                        <i className="fe-dollar-sign font-22 avatar-title text-danger"></i>
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="text-end">
                                                        <h3 className="text-dark mt-1">
                                                            <CountUp isCounting end={dashboardCount?.data?.totalTransactions || 0} duration={2} />
                                                        </h3>
                                                        <p className="text-muted mb-1 text-truncate">Total Transactions</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;