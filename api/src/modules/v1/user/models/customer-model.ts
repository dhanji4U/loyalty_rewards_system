import { Response } from "express";
import { Customer, Prisma } from "@prisma/client";
import moment from "moment";
import AWS from "aws-sdk";
import { logger } from "@utils/logger.js";
import { sendResponse } from "@middleware/header-middleware.js";
import CODES from "@config/codes.js";
import prisma, { getSingleDetails, singleInsert, singleUpdate } from "@config/prisma.js";
// import { sendSMS } from "@config/common.js";
import { GLOBALS } from "@config/constants.js";



interface CustomerListResult {
    items: {
        id: number;
        name: string;
        email: string | null;
        phone: string | null;
        country_code: string | null;
        profile_image: string;
        total_earned: number;
        total_redeemed: number;
        current_balance: number;
        is_active: boolean;
        created_at: Date;
    }[];
    currentRowCount: number;
    totalCount: number;
}

export class CustomerModel {

    // Function to get customer details
    static async getCustomerDetails(args: Prisma.CustomerFindFirstArgs): Promise<Customer | null> {
        try {
            const customer = await getSingleDetails("customer", args);

            if (customer) {
                // Add full profile image URL
                customer.profile_image = customer.profile_image
                    ? `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.CUSTOMER_IMAGE}${customer.profile_image}`
                    : `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.CUSTOMER_IMAGE}'default.png'`;

                // Add full phone number
                customer.phone = `${customer.country_code} ${customer.phone}`;
            }

            return customer;
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return null;
        }
    }

    // Function to check uniqueness of email and phone
    static async checkUniqueFields(customerId: number | undefined, request: any): Promise<{ code: number; message: { keyword: string; components: {} }; unique: boolean }> {
        try {
            // Check email uniqueness
            if (request.email && request.email !== "") {
                const emailCondition: Prisma.CustomerWhereInput = {
                    email: request.email,
                    is_deleted: false,
                    ...(customerId && { id: { not: customerId } }),
                };

                const existingEmail = await getSingleDetails("customer", { where: emailCondition });

                if (existingEmail) {
                    return {
                        code: CODES.ERROR_CODE,
                        message: { keyword: "rest_keywords_duplicate_email", components: {} },
                        unique: false,
                    };
                }
            }

            // Check phone uniqueness
            if (request.phone && request.phone !== "" && request.country_code && request.country_code !== "") {
                const phoneCondition: Prisma.CustomerWhereInput = {
                    phone: request.phone,
                    country_code: request.country_code,
                    is_deleted: false,
                    ...(customerId && { id: { not: customerId } }),
                };

                const existingPhone = await getSingleDetails("customer", { where: phoneCondition });

                if (existingPhone) {
                    return {
                        code: CODES.ERROR_CODE,
                        message: { keyword: "rest_keywords_duplicate_phonenumber", components: {} },
                        unique: false,
                    };
                }
            }

            return { code: CODES.SUCCESS_CODE, message: { keyword: "rest_keywords_success", components: {} }, unique: true };
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return {
                code: CODES.ERROR_CODE,
                message: { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } },
                unique: false,
            };
        }
    }

    // Function to add a new customer
    static async addCustomer(request: any, result: Response): Promise<void> {

        try {
            // Check uniqueness of email and phone
            const uniqueCheck = await CustomerModel.checkUniqueFields(undefined, request);

            if (!uniqueCheck.unique) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, uniqueCheck.code, uniqueCheck.message, null);
            }

            const customerParam: Prisma.CustomerCreateInput = {
                name: request.name,
                email: request.email || null,
                phone: request.phone || null,
                country_code: request.country_code || null,
                profile_image: request.profile_image || "default.png",
                total_earned: 0,
                total_redeemed: 0,
                current_balance: 0,
                is_active: true,
                is_deleted: false,
                created_at: moment.utc(new Date()).toDate(),
                updated_at: moment.utc(new Date()).toDate(),
            };

            const newCustomer = await singleInsert("customer", { data: customerParam });

            if (newCustomer && newCustomer.id) {

                // Send SMS after successful insert
                const rawCountryCode = customerParam.country_code || '91';
                const countryCode = rawCountryCode.replace('+', '');
                const fullPhone = `${countryCode}${customerParam.phone}`;

                const message = `Hello ${customerParam.name}, you have been successfully registered with our ${GLOBALS.APP_NAME} Petrol Pump.`;

                // try {
                //     await sendSMS(fullPhone, message, 0); // otp_code is optional, pass 0
                // } catch (smsError) {
                //     console.warn('SMS sending failed:', smsError); // Don't block customer creation
                // }

                const customerDetails = await CustomerModel.getCustomerDetails({ where: { id: newCustomer.id }, });
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_customer_add_succ", components: {} }, customerDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_customer_add_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            // 🚨 Prisma Unique Constraint Error
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {

                const target = error.meta?.target as string[] | undefined;
                const field = target?.includes("email") ? "email" : "phone";
                // return res.status(400).json({
                //     code: CODES.ERROR_CODE,
                //     message: {
                //         keyword: field === "email" ? "rest_keywords_duplicate_email" : "rest_keywords_duplicate_phonenumber",
                //         components: {},
                //     },
                // });

                return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: field === "email" ? "rest_keywords_duplicate_email" : "rest_keywords_duplicate_phonenumber", components: { error: err.message } }, null);
            }

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to edit customer details
    static async editCustomer(request: any, result: Response): Promise<void> {
        try {

            // Check uniqueness of email and phone
            const uniqueCheck = await CustomerModel.checkUniqueFields(request.customer_id, request);

            if (!uniqueCheck.unique) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, uniqueCheck.code, uniqueCheck.message, null);
            }

            const customerParam: Prisma.CustomerUpdateInput = {
                name: request.name,
                email: request.email || null,
                phone: request.phone || null,
                country_code: request.country_code || null,
                ...(request.profile_image && { profile_image: request.profile_image }),
                updated_at: moment.utc(new Date()).toDate(),
            };

            const updateDetails = await singleUpdate("customer", {
                where: { id: request.customer_id },
                data: customerParam,
            });

            if (updateDetails && updateDetails.id) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_customer_edit_succ", components: {} }, updateDetails);
            } else {
                return sendResponse(
                    request,
                    result,
                    CODES.SUCCESS_STATUS,
                    CODES.ERROR_CODE,
                    { keyword: "rest_keywords_customer_edit_fail", components: {} },
                    null
                );
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to delete a customer (soft delete)
    static async deleteCustomer(request: any, result: Response): Promise<void> {
        try {
            const customerDetails = await CustomerModel.getCustomerDetails({
                where: { id: request.customer_id, is_deleted: false },
            });

            if (!customerDetails) {
                return sendResponse(
                    request,
                    result,
                    CODES.SUCCESS_STATUS,
                    CODES.NODATA_CODE,
                    { keyword: "rest_keywords_customer_not_found", components: {} },
                    null
                );
            }

            const updateDetails = await singleUpdate("customer", {
                where: { id: customerDetails.id },
                data: { is_deleted: true, updated_at: moment.utc(new Date()).toDate() },
            });

            if (updateDetails && updateDetails.id) {
                return sendResponse(
                    request,
                    result,
                    CODES.SUCCESS_STATUS,
                    CODES.SUCCESS_CODE,
                    { keyword: "rest_keywords_customer_delete_succ", components: {} },
                    updateDetails
                );
            } else {
                return sendResponse(
                    request,
                    result,
                    CODES.SUCCESS_STATUS,
                    CODES.ERROR_CODE,
                    { keyword: "rest_keywords_customer_delete_fail", components: {} },
                    null
                );
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to block or unblock a customer
    static async blockUnblockCustomer(request: any, result: Response): Promise<void> {
        try {
            const customerDetails = await CustomerModel.getCustomerDetails({
                where: { id: request.customer_id, is_deleted: false },
            });

            if (!customerDetails) {
                return sendResponse(
                    request,
                    result,
                    CODES.SUCCESS_STATUS,
                    CODES.NODATA_CODE,
                    { keyword: "rest_keywords_customer_not_found", components: {} },
                    null
                );
            }

            const updateDetails = await singleUpdate("customer", {
                where: { id: customerDetails.id },
                data: { is_active: request.status, updated_at: moment.utc(new Date()).toDate() },
            });

            if (updateDetails && updateDetails.id) {
                return sendResponse(
                    request,
                    result,
                    CODES.SUCCESS_STATUS,
                    CODES.SUCCESS_CODE,
                    {
                        keyword: "rest_keywords_customer_block_unblock_succ",
                        components: { status: request.status ? "unblocked" : "blocked" },
                    },
                    updateDetails
                );
            } else {
                return sendResponse(
                    request,
                    result,
                    CODES.SUCCESS_STATUS,
                    CODES.ERROR_CODE,
                    { keyword: "rest_keywords_customer_block_unblock_fail", components: {} },
                    null
                );
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to get a list of customers with pagination
    static async getCustomers(request: any, result: Response): Promise<void> {
        try {
            const page = request.page || 1;
            const limit = request.limit || 10;
            const skip = (page - 1) * limit;

            const whereCondition: Prisma.CustomerWhereInput = {
                is_deleted: false,
                ...(request.search && {
                    OR: [
                        { name: { contains: request.search, mode: "insensitive" } },
                        { email: { contains: request.search, mode: "insensitive" } },
                        { phone: { contains: request.search } },
                    ],
                }),
            };

            const [items, currentRowCount, totalCount] = await Promise.all([
                prisma.customer.findMany({
                    where: whereCondition,
                    skip,
                    take: limit,
                    orderBy: { created_at: "desc" },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        country_code: true,
                        profile_image: true,
                        total_earned: true,
                        total_redeemed: true,
                        current_balance: true,
                        is_active: true,
                        created_at: true,
                    },
                }),
                prisma.customer.count({ where: whereCondition }),
                prisma.customer.count({ where: { is_deleted: false } }),
            ]);

            const updatedItems = items.map((item) => ({
                ...item,
                full_phone: `${item.country_code} ${item.phone}`,
                phone: `${item.phone}`,
                profile_image: item.profile_image
                    ? `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.CUSTOMER_IMAGE}${item.profile_image}`
                    : `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.CUSTOMER_IMAGE}'default.png'`,
            }));

            const response: CustomerListResult = {
                items: updatedItems,
                currentRowCount,
                totalCount,
            };

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_customer_get_succ", components: {} }, response);
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }
}