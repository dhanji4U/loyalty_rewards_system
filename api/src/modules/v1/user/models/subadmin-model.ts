import { Response } from "express";
import { Admin, Prisma } from "@prisma/client";
import moment from "moment";
import bcrypt from "bcrypt";
import { logger } from "@utils/logger.js";
import { sendResponse } from "@middleware/header-middleware.js";
import CODES from "@config/codes.js";
import prisma, { getSingleDetails, singleInsert, singleUpdate } from "@config/prisma.js";
import { generateSubAdminEmail } from "@config/templates.js";
import { sendEmail } from "@config/common.js";
import { GLOBALS } from "@config/constants.js";

interface SubAdminListResult {
    items: {
        id: number;
        name: string;
        email: string | null;
        role: string | null;
        login_status: string | null;
        profile_image: string;
        last_login: Date;
        is_active: boolean;
        created_at: Date;
    }[];
    currentRowCount: number;
    totalCount: number;
}

interface SubAdminModuleResult {
    items: {
        id: number;
        name: string;
        key: string;
    }[];
}

export class SubAdminModel {
    // Function to get customer details
    static async getSubAdminDetails(args: Prisma.AdminFindFirstArgs): Promise<Admin | null> {
        try {

            const admin = await getSingleDetails("admin", args);

            if (admin) {
                // Add full profile image URL
                admin.profile_image = admin.profile_image
                    ? `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}${admin.profile_image}`
                    : `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}'default.png'`;

                // Add full phone number
                admin.phone = `${admin.country_code} ${admin.phone}`;
            }

            return admin;
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return null;
        }
    }

    // Function to check uniqueness of email and phone
    static async checkUniqueFields(adminId: number | undefined, request: any): Promise<{ code: number; message: { keyword: string; components: {} }; unique: boolean }> {
        try {
            // Check email uniqueness
            if (request.email && request.email !== "") {
                const emailCondition: Prisma.AdminWhereInput = {
                    email: request.email,
                    is_deleted: false,
                    ...(adminId && { id: { not: adminId } }),
                };

                const existingEmail = await getSingleDetails("admin", { where: emailCondition });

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
                const phoneCondition: Prisma.AdminWhereInput = {
                    phone: request.phone,
                    country_code: request.country_code,
                    is_deleted: false,
                    ...(adminId && { id: { not: adminId } }),
                };

                const existingPhone = await getSingleDetails("admin", { where: phoneCondition });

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
    static async addSubAdmin(request: any, result: Response): Promise<void> {
        try {

            // Check uniqueness of email and phone
            const uniqueCheck = await SubAdminModel.checkUniqueFields(undefined, request);

            if (!uniqueCheck.unique) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, uniqueCheck.code, uniqueCheck.message, null);
            }

            // Hash password before saving
            const hashedPassword = await bcrypt.hash(request.password, 10); // 10 is salt rounds

            const subAdminParam: Prisma.AdminCreateInput = {
                name: request.name,
                email: request.email,
                password: hashedPassword,
                phone: request.phone,
                country_code: request.country_code,
                role: request.role || 'SUBADMIN',
                profile_image: request.profile_image || "default.png",
                login_status: 'Offline',

                // Permissions (optional)
                permissions: request.permissions || {
                    dashboard: true,
                },

                petrol_pump_admins: {
                    create: {
                        petrol_pump_id: request.petrol_pump_id,
                        assigned_at: new Date(),
                    }
                },

                is_active: true,
                is_deleted: false,
                created_at: moment.utc(new Date()).toDate(),
                updated_at: moment.utc(new Date()).toDate(),
            };

            const newSubAdmin = await singleInsert("admin", { data: subAdminParam });

            if (newSubAdmin && newSubAdmin.id) {

                const userDetails = await SubAdminModel.getSubAdminDetails({ where: { id: newSubAdmin.id }, });

                const userProfileWitPassword = { ...userDetails, dec_password: request.password };
                const emailOtpTemplate = await generateSubAdminEmail(userProfileWitPassword);

                await sendEmail(`${GLOBALS.APP_NAME} - Panel Credentials`, userDetails?.email, emailOtpTemplate);

                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_subadmin_add_succ", components: {} }, userDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_subadmin_add_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to edit customer details
    static async editSubAdmin(request: any, result: Response): Promise<void> {
        try {
            // Check uniqueness of email and phone
            const uniqueCheck = await SubAdminModel.checkUniqueFields(request.subadmin_id, request);

            if (!uniqueCheck.unique) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, uniqueCheck.code, uniqueCheck.message, null);
            }

            const subAdminParam: Prisma.AdminUpdateInput = {
                name: request.name,
                email: request.email,
                password: request.password,
                phone: request.phone,
                country_code: request.country_code,
                ...(request.permissions && { permissions: request.permissions }),
                ...(request.profile_image && { profile_image: request.profile_image }),
                updated_at: moment.utc(new Date()).toDate(),
            };

            if (request.password != undefined && request.password) {
                // Hash password before saving
                const hashedPassword = await bcrypt.hash(request.password, 10); // 10 is salt rounds
                subAdminParam.password = hashedPassword;
            }

            const updateDetails = await singleUpdate("admin", {
                where: { id: request.subadmin_id },
                data: subAdminParam,
            });

            // If petrol pump reassignment is requested (we will manage it later)
            // if (request.petrol_pump_id) {
            //     await singleUpdate("petrol_pump_admin", {
            //         where: { admin_id: request.subadmin_id },
            //         data: {
            //             petrol_pump_id: request.petrol_pump_id,
            //             assigned_at: new Date(),
            //         },
            //     });
            // }

            if (updateDetails && updateDetails.id) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_subadmin_edit_succ", components: {} }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_subadmin_edit_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to delete a customer (soft delete)
    static async deleteSubAdmin(request: any, result: Response): Promise<void> {
        try {
            const userDetails = await SubAdminModel.getSubAdminDetails({
                where: { id: request.subadmin_id, is_deleted: false },
            });

            if (!userDetails) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: "rest_keywords_subadmin_not_found", components: {} }, null);
            }

            const updateDetails = await singleUpdate("admin", {
                where: { id: userDetails.id },
                data: { is_deleted: true, updated_at: moment.utc(new Date()).toDate() },
            });

            if (updateDetails && updateDetails.id) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_subadmin_delete_succ", components: {} }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_subadmin_delete_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to block or unblock a customer
    static async blockUnblockSubAdmin(request: any, result: Response): Promise<void> {
        try {
            const userDetails = await SubAdminModel.getSubAdminDetails({
                where: { id: request.subadmin_id, is_deleted: false },
            });

            if (!userDetails) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: "rest_keywords_subadmin_not_found", components: {} }, null);
            }

            const updateDetails = await singleUpdate("admin", {
                where: { id: userDetails.id },
                data: { is_active: request.status, updated_at: moment.utc(new Date()).toDate() },
            });

            if (updateDetails && updateDetails.id) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_subadmin_block_unblock_succ", components: { status: request.status ? "unblocked" : "blocked" }, }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_subadmin_block_unblock_fail", components: { status: request.status ? "unblocked" : "blocked" }, }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to get a list of customers with pagination
    static async getSubAdmins(request: any, result: Response): Promise<void> {

        try {

            const page = request.page || 1;
            const limit = request.limit || 10;
            const skip = (page - 1) * limit;

            const whereCondition: Prisma.AdminWhereInput = {
                role: 'SUBADMIN',
                is_deleted: false,
                ...(request.search && {
                    OR: [
                        { name: { contains: request.search, mode: "insensitive" } },
                        { email: { contains: request.search, mode: "insensitive" } },
                    ],
                }),
            };

            const [items, currentRowCount, totalCount] = await Promise.all([
                prisma.admin.findMany({
                    where: whereCondition,
                    skip,
                    take: limit,
                    orderBy: { created_at: "desc" },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                        login_status: true,
                        profile_image: true,
                        last_login: true,
                        is_active: true,
                        created_at: true,
                    },
                }),
                prisma.admin.count({ where: whereCondition }),
                prisma.admin.count({ where: { role: 'SUBADMIN', is_deleted: false } }),
            ]);

            const updatedItems = items.map((item) => ({
                ...item,
                profile_image: item.profile_image
                    ? `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}${item.profile_image}`
                    : `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}'default.png'`,
            }));

            const response: SubAdminListResult = {
                items: updatedItems,
                currentRowCount,
                totalCount,
            };

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_subadmin_get_succ", components: {} }, response);

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }


    // Function to get a list of customers with pagination
    static async getSubAdminModules(request: any, result: Response): Promise<void> {

        try {

            const [items] = await Promise.all([
                prisma.adminModule.findMany({
                    select: {
                        id: true,
                        name: true,
                        key: true,
                    },
                }),
            ]);

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_subadmin_module_get_succ", components: {} }, items);

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }
}