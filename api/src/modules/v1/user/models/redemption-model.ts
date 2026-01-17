import { Response } from "express";
import { Redemption, Prisma, RedemptionRequest } from "@prisma/client";
import moment from "moment";
import { logger } from "@utils/logger.js";
import { sendResponse } from "@middleware/header-middleware.js";
import CODES from "@config/codes.js";
import prisma, { getSingleDetails, singleInsert, singleUpdate } from "@config/prisma.js";

interface RedemptionRequestListResult {
    items: {
        id: number;
        points_requested: number;
        reward_type: string | null;
        status: 'PENDING' | 'APPROVED' | 'REJECTED';
        requested_at: Date;
        approved_at: Date | null;
        is_deleted: boolean;
        created_at: Date;
        updated_at: Date;
        customer: {
            id: number;
            name: string;
        };
        requested_by: {
            id: number;
            name: string;
        };
        approved_by: {
            id: number;
            name: string;
        } | null;
        petrol_pump: {
            id: number;
            name: string;
        };
    }[];
    currentRowCount: number;
    totalCount: number;
}


export class RedemptionModel {
    // Function to get redemption_request details
    static async getRedemptionRequestDetails(args: Prisma.RedemptionRequestFindFirstArgs): Promise<RedemptionRequest | null> {
        try {
            const data = await getSingleDetails("redemption_request", {
                ...args,
            });

            return data;
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return null;
        }
    }


    // Function to add a new redemption_request
    static async addRedemptionRequest(request: any, result: Response): Promise<void> {
        try {
            const customer = await prisma.customer.findUnique({
                where: { id: request.customer_id },
                select: { current_balance: true },
            });

            if (!customer) {
                return sendResponse(request, result, CODES.SUCCESS_CODE, CODES.ERROR_CODE, { keyword: "rest_keywords_customer_not_found", components: {} }, null);
            }

            if (customer.current_balance <= request.points_requested) {
                return sendResponse(request, result, CODES.SUCCESS_CODE, CODES.ERROR_CODE, { keyword: "rest_keywords_insufficient_points", components: {} }, null);
            }

            const redemptionParam: Prisma.RedemptionRequestCreateInput = {
                customer: { connect: { id: request.customer_id } },
                requested_by: { connect: { id: request.requested_by_id } },
                petrol_pump: { connect: { id: request.petrol_pump_id } },
                points_requested: request.points_requested,
                amount_redeemed: request.amount_redeemed,
                reward_type: request.reward_type || null,
                status: "PENDING",
                requested_at: moment.utc(new Date()).toDate(),
                is_deleted: false,
                created_at: moment.utc(new Date()).toDate(),
                updated_at: moment.utc(new Date()).toDate(),
            };

            const newRedemption = await singleInsert("redemption_request", { data: redemptionParam });

            if (newRedemption?.id) {
                const redemptionRequestDetails = await RedemptionModel.getRedemptionRequestDetails({ where: { id: newRedemption.id } });
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_redemption_request_add_succ", components: {} }, redemptionRequestDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_redemption_request_add_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }


    // Function to edit redemption_request details
    static async editRedemptionRequest(request: any, result: Response): Promise<void> {
        try {

            const customer = await prisma.customer.findUnique({
                where: { id: request.customer_id },
                select: { current_balance: true },
            });

            if (!customer) {
                return sendResponse(request, result, CODES.SUCCESS_CODE, CODES.ERROR_CODE, { keyword: "rest_keywords_customer_not_found", components: {} }, null);
            }

            if (customer.current_balance <= request.points_requested) {
                return sendResponse(request, result, CODES.SUCCESS_CODE, CODES.ERROR_CODE, { keyword: "rest_keywords_insufficient_points", components: {} }, null);
            }

            const updateParam: Prisma.RedemptionRequestUpdateInput = {
                customer: {
                    connect: { id: request.customer_id },
                },
                requested_by: {
                    connect: { id: request.requested_by_id },
                },
                petrol_pump: {
                    connect: { id: request.petrol_pump_id },
                },
                points_requested: request.points_requested,
                amount_redeemed: request.amount_redeemed,
                reward_type: request.reward_type || null,
                updated_at: moment.utc(new Date()).toDate(),
            };

            const updateDetails = await singleUpdate("redemption_request", {
                where: { id: request.redemption_request_id },
                data: updateParam,
            });

            if (updateDetails && updateDetails.id) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_redemption_request_edit_succ", components: {} }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_redemption_request_edit_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to delete a redemption_request (soft delete)
    static async deleteRedemptionRequest(request: any, result: Response): Promise<void> {
        try {
            const redemptionRequestDetails = await RedemptionModel.getRedemptionRequestDetails({
                where: { id: request.redemption_request_id, is_deleted: false },
            });

            if (!redemptionRequestDetails) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: "rest_keywords_redemption_request_not_found", components: {} }, null);
            }

            const updateDetails = await singleUpdate("redemption_request", {
                where: { id: redemptionRequestDetails.id },
                data: { is_deleted: true, updated_at: moment.utc(new Date()).toDate() },
            });

            if (updateDetails && updateDetails.id) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_redemption_request_delete_succ", components: {} }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_redemption_request_delete_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to get a list of redemption_requests with pagination
    static async getRedemptionRequests(request: any, result: Response): Promise<void> {
        try {
            const page: number = request.page || 1;
            const limit: number = request.limit || 10;
            const skip = (page - 1) * limit;

            const isAdmin = request.login_user_role === 'ADMIN';

            const whereCondition: Prisma.RedemptionRequestWhereInput = {
                is_deleted: false,
                ...(request.customer_id && {
                    customer_id: request.customer_id,
                }),
                ...(isAdmin ? {} : { requested_by: { id: request.login_user_id } }),
                ...(request.search && {
                    OR: [
                        { customer: { name: { contains: request.search, mode: "insensitive" } } },
                        { requested_by: { name: { contains: request.search, mode: "insensitive" } } },
                        { approved_by: { name: { contains: request.search, mode: "insensitive" } } },
                        { petrol_pump: { name: { contains: request.search, mode: "insensitive" } } },
                    ],
                }),
            };

            const [items, currentRowCount, totalCount] = await Promise.all([
                prisma.redemptionRequest.findMany({
                    where: whereCondition,
                    skip,
                    take: limit,
                    orderBy: { created_at: "desc" },
                    include: {
                        customer: { select: { id: true, name: true } },
                        requested_by: { select: { id: true, name: true } },
                        approved_by: { select: { id: true, name: true } },
                        petrol_pump: { select: { id: true, name: true } },
                    },
                }),
                prisma.redemptionRequest.count({ where: whereCondition }),
                prisma.redemptionRequest.count({
                    where: {
                        is_deleted: false, ...(request.customer_id && {
                            customer_id: request.customer_id,
                        }),
                    }
                }),
            ]);

            const response: RedemptionRequestListResult = { items, currentRowCount, totalCount };

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_redemption_request_get_succ", components: {} }, response);
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    static async changeRedemptionRequestStatus(request: any, result: Response): Promise<void> {
        try {
            const redemptionRequestDetails = await RedemptionModel.getRedemptionRequestDetails({
                where: { id: request.redemption_request_id, is_deleted: false },
            });

            // Allow only ADMIN
            if (request.login_user_role !== 'ADMIN') {
                return sendResponse(request, result, CODES.UNAUTHORIZED, CODES.ERROR_CODE, { keyword: "rest_keywords_unauthorized", components: {} }, null);
            }

            if (!redemptionRequestDetails) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: "rest_keywords_redemption_request_not_found", components: {} }, null);
            }

            const params = {
                status: request.status,
                ...(request.status === 'REJECTED' ? { reason: request.reason } : {}),
                approved_by_id: request.login_user_id,
                updated_at: moment.utc(new Date()).toDate()
            };

            const updateDetails = await singleUpdate("redemption_request", {
                where: { id: redemptionRequestDetails.id },
                data: params,
            });


            if (updateDetails && updateDetails.id) {

                if (request.status === 'APPROVED') {

                    // ✅ Use values from redemptionRequestDetails
                    await prisma.redemption.create({
                        data: {
                            customer: { connect: { id: redemptionRequestDetails.customer_id } },
                            admin: { connect: { id: request.login_user_id } },
                            petrol_pump: { connect: { id: redemptionRequestDetails.petrol_pump_id } },
                            points_redeemed: redemptionRequestDetails.points_requested,
                            reward_type: redemptionRequestDetails.reward_type || null,
                            created_at: moment.utc(new Date()).toDate(),
                            updated_at: moment.utc(new Date()).toDate(),
                        },
                    });

                    await prisma.customer.update({
                        where: { id: redemptionRequestDetails.customer_id },
                        data: {
                            current_balance: {
                                decrement: redemptionRequestDetails.points_requested,
                            },
                            updated_at: moment.utc(new Date()).toDate(),
                        },
                    });
                }

                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_redemption_request_status_change_succ", components: { status: request.status.toLowerCase() } }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_redemption_request_status_change_fail", components: { status: request.status.toLowerCase() } }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to get a list of redemptions with pagination
    static async getRedemptions(request: any, result: Response): Promise<void> {
        try {
            const page: number = request.page || 1;
            const limit: number = request.limit || 10;
            const skip = (page - 1) * limit;

            // const whereCondition: Prisma.RedemptionWhereInput = {
            //     is_deleted: false,
            //     ...(request.customer_id && {
            //         customer_id: request.customer_id,
            //     }),
            //     ...(request.search && {
            //         OR: [
            //             { customer: { name: { contains: request.search, mode: "insensitive" } } },
            //             { admin: { name: { contains: request.search, mode: "insensitive" } } },
            //             { petrol_pump: { name: { contains: request.search, mode: "insensitive" } } },
            //             { reward_type: { contains: request.search, mode: "insensitive" } }
            //         ]
            //     })
            // };

            const search = request.search?.trim();
            const isValidNumber = !isNaN(Number(search));
            const searchNumber = isValidNumber ? Number(search) : null;

            const orConditions: Prisma.RedemptionWhereInput[] = [];

            if (search) {
                // String-based fields
                orConditions.push(
                    { customer: { name: { contains: search, mode: "insensitive" } } },
                    { admin: { name: { contains: search, mode: "insensitive" } } },
                    { petrol_pump: { name: { contains: search, mode: "insensitive" } } },
                    { reward_type: { contains: search, mode: "insensitive" } }
                );

                // Numeric fields
                if (isValidNumber && searchNumber !== null) {
                    orConditions.push(
                        { points_redeemed: { equals: searchNumber } },
                        { amount_redeemed: { equals: searchNumber } }
                    );
                }
            }

            const whereCondition: Prisma.RedemptionWhereInput = {
                is_deleted: false,
                ...(request.customer_id && {
                    customer_id: request.customer_id,
                }),
                ...(orConditions.length > 0 && { OR: orConditions }),
            };


            const [items, currentRowCount, totalCount] = await Promise.all([
                prisma.redemption.findMany({
                    where: whereCondition,
                    skip,
                    take: limit,
                    orderBy: { created_at: "desc" },
                    include: {
                        customer: { select: { id: true, name: true } },
                        admin: { select: { id: true, name: true } },
                        petrol_pump: { select: { id: true, name: true } },
                    },
                }),
                prisma.redemption.count({ where: whereCondition }),
                prisma.redemption.count({
                    where: {
                        is_deleted: false, ...(request.customer_id && {
                            customer_id: request.customer_id,
                        }),
                    }
                }),
            ]);

            const response = { items, currentRowCount, totalCount };

            return sendResponse(
                request,
                result,
                CODES.SUCCESS_STATUS,
                CODES.SUCCESS_CODE,
                { keyword: "rest_keywords_redemption_get_succ", components: {} },
                response
            );
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    static async addRedemptionByAdmin(request: any, result: Response): Promise<void> {
        try {
            // Allow only ADMIN
            if (request.login_user_role !== 'ADMIN') {
                return sendResponse(request, result, CODES.UNAUTHORIZED, CODES.ERROR_CODE, { keyword: "rest_keywords_unauthorized", components: {} }, null);
            }

            // Get customer balance
            const customer = await prisma.customer.findUnique({
                where: { id: request.customer_id },
                select: { current_balance: true },
            });

            if (!customer) {
                return sendResponse(request, result, CODES.SUCCESS_CODE, CODES.ERROR_CODE, { keyword: "rest_keywords_customer_not_found", components: {} }, null);
            }

            if (customer.current_balance <= request.points_redeemed) {
                return sendResponse(request, result, CODES.SUCCESS_CODE, CODES.ERROR_CODE, { keyword: "rest_keywords_insufficient_points", components: {} }, null);
            }

            // Insert into Redemption table
            const redemptionData: Prisma.RedemptionCreateInput = {
                customer: { connect: { id: request.customer_id } },
                admin: { connect: { id: request.login_user_id } },
                petrol_pump: { connect: { id: request.petrol_pump_id } },
                points_redeemed: request.points_redeemed,
                amount_redeemed: request.amount_redeemed,
                reward_type: request.reward_type || null,
                created_at: moment.utc(new Date()).toDate(),
                updated_at: moment.utc(new Date()).toDate(),
            };

            const newRedemption = await singleInsert("redemption", { data: redemptionData });

            // Update Customer Balance
            await prisma.customer.update({
                where: { id: request.customer_id },
                data: {
                    total_redeemed: { increment: request.points_redeemed },
                    current_balance: { decrement: request.points_redeemed, },
                    updated_at: moment.utc(new Date()).toDate(),
                },
            });

            if (newRedemption?.id) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_redemption_add_succ", components: {} }, newRedemption);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_redemption_add_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, {
                keyword: "rest_keywords_keywords_internal_error",
                components: { error: err.message },
            }, null);
        }
    }

    static async deleteRedemption(request: any, result: Response): Promise<void> {
        try {
            const redemption = await prisma.redemption.findUnique({
                where: { id: request.redemption_id },
            });

            if (!redemption || redemption.is_deleted) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, {
                    keyword: "rest_keywords_redemption_not_found",
                    components: {},
                }, null);
            }

            // Refund points
            await prisma.customer.update({
                where: { id: redemption.customer_id },
                data: {
                    total_redeemed: { decrement: redemption.points_redeemed },
                    current_balance: { increment: redemption.points_redeemed, },
                    updated_at: moment.utc(new Date()).toDate(),
                },
            });

            // Soft delete redemption
            const updated = await prisma.redemption.update({
                where: { id: redemption.id },
                data: {
                    is_deleted: true,
                    updated_at: moment.utc(new Date()).toDate(),
                },
            });

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_redemption_delete_succ", components: {}, }, updated);
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, {
                keyword: "rest_keywords_internal_error",
                components: { error: err.message },
            }, null);
        }
    }

}