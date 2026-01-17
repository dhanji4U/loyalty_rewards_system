import { Response } from "express";
import { Admin, Prisma } from "@prisma/client";
import moment from "moment";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from 'crypto';

// import { generateOtpEmail } from "@config/templates.js";
import { getSingleDetails, singleUpdate } from "config/prisma.js";
import { logger } from "utils/logger.js";
import { sendResponse } from "middlewares/header-middleware.js";
import CODES from "config/codes.js";
import { generateForgotPasswordEmail } from "@config/templates.js";
import { sendEmail } from "@config/common.js";
import { GLOBALS } from "@config/constants.js";


export class AuthModel {

    // Function to get user details
    static async getUserDetails(args: Prisma.AdminFindFirstArgs): Promise<Admin | null> {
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

    // Function to update user details
    static async updateUser(where: Prisma.AdminWhereUniqueInput, data: Prisma.AdminUpdateInput): Promise<Admin | null> {
        try {
            return await singleUpdate('admin', { where, data, });
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return null;
        }
    }

    static async login(request: any, result: Response): Promise<void> {

        try {
            const condition = { email: request.email, is_deleted: false };

            const userProfile = await AuthModel.getUserDetails({ where: condition });

            if (userProfile !== null) {

                const isMatch = await bcrypt.compare(request.password, userProfile.password);

                if (!isMatch) {

                    return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: 'rest_keywords_invalid_password', components: {} }, null);

                } else if (userProfile.is_active === false) {

                    return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ACCOUNT_INACTIVE, { keyword: 'rest_keywords_inactive_accountby_admin', components: {} }, null);

                } else {

                    const loginParams: Prisma.AdminUpdateInput = {
                        login_status: "Online",
                        last_login: moment.utc(new Date()).toDate(),
                        updated_at: moment.utc(new Date()).toDate()
                    };

                    const updateDetails = await AuthModel.updateUser({ id: userProfile.id }, loginParams);

                    if (!updateDetails) {
                        return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: 'error_updating_user' }, null);
                    }

                    if (updateDetails) {
                        // Add full profile image URL
                        updateDetails.profile_image = updateDetails.profile_image
                            ? `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}${updateDetails.profile_image}`
                            : `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}'default.png'`;

                        // Add full phone number
                        updateDetails.phone = `${updateDetails.country_code} ${updateDetails.phone}`;
                    }

                    const token = jwt.sign({ ...updateDetails }, process.env.JWT_SECRET, { expiresIn: '1d' });

                    const response = {
                        ...updateDetails,
                        token
                    }

                    return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: 'rest_keywords_user_login_success', components: {} }, response);
                }
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: 'rest_keywords_invalid_logindetails', components: {} }, null);
            }

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: 'rest_keywords_keywords_internal_error', components: { error: err.message } }, null);
        }
    }

    static async forgotPassword(request: any, result: Response): Promise<void> {
        try {

            const condition = { email: request.email, is_deleted: false };

            const userProfile = await AuthModel.getUserDetails({ where: condition });

            if (userProfile !== null) {

                // Step 1: Generate a secure token
                const token = crypto.randomBytes(32).toString('hex');
                const expiry = moment().add(1, 'hour').toDate();

                // Step 2: Save token in DB (ensure your user table has these fields)
                await AuthModel.updateUser({ id: userProfile.id }, {
                    reset_token: token,
                    reset_token_expires: expiry
                });

                // Step 3: Create reset URL
                const resetUrl = `${GLOBALS.ADMIN_BASE_URL}reset-password/${token}`;

                const userProfileWithResetLink = { ...userProfile, reset_link: resetUrl };
                const emailOtpTemplate = await generateForgotPasswordEmail(userProfileWithResetLink);
                const emailSended = await sendEmail(`${GLOBALS.APP_NAME} - Verify Email`, request.email, emailOtpTemplate);

                if (emailSended) {
                    return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: 'rest_keywords_forgot_password_success', components: {} }, null);
                } else {
                    return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_somethingwrong_sending_an_email", components: {} }, null);
                }
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: 'rest_keywords_forgot_password_failed', components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: 'rest_keywords_keywords_internal_error', components: { error: err.message } }, null);
        }
    }

    static async resetPasswordTokenVerification(request: any, result: Response): Promise<void> {
        try {
            const { reset_token } = request;

            const user = await AuthModel.getUserDetails({
                where: {
                    reset_token,
                    reset_token_expires: { gte: new Date() }, // Check if token not expired
                    is_deleted: false
                }
            });

            if (!user) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: 'rest_keywords_reset_token_invalid_or_expired', components: {} }, null);
            }

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: 'rest_keywords_token_valid', components: {} }, null);

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: 'rest_keywords_internal_error', components: { error: err.message } }, null);
        }
    }

    static async updateProfile(request: any, result: Response): Promise<void> {
        try {

            const condition = { id: request.login_user_id, is_deleted: false };

            // Set user as offline
            const updateDetails = await AuthModel.updateUser(condition, {
                name: request.name,
                email: request.email,
                phone: request.phone,
                country_code: request.country_code,
                ...(request.profile_image !== undefined && request.profile_image !== '' && { profile_image: request.profile_image }),
                updated_at: moment.utc(new Date()).toDate()
            });

            if (!updateDetails) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: 'rest_keywords_profile_update_failed' }, null);
            }

            if (updateDetails) {
                // Add full profile image URL
                updateDetails.profile_image = updateDetails.profile_image
                    ? `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}${updateDetails.profile_image}`
                    : `${GLOBALS.S3_BUCKET_ROOT}${GLOBALS.ADMIN_IMAGE}'default.png'`;

                // Add full phone number
                updateDetails.phone = `${updateDetails.country_code} ${updateDetails.phone}`;
            }

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: 'rest_keywords_profile_update_success', components: {} }, updateDetails);

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: 'rest_keywords_keywords_internal_error', components: { error: err.message } }, null);
        }
    }

    static async logout(request: any, result: Response): Promise<void> {
        try {

            const condition = { id: request.login_user_id, is_deleted: false };

            // Set user as offline
            await AuthModel.updateUser(condition, {
                login_status: "Offline",
                updated_at: moment.utc(new Date()).toDate()
            });

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: 'rest_keywords_userlogout_success', components: {} }, null);

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: 'rest_keywords_keywords_internal_error', components: { error: err.message } }, null);
        }
    }

    static async resetPassword(request: any, result: Response): Promise<void> {
        try {
            const whereCondition = {
                where: {
                    reset_token: request.reset_token,
                    is_active: true,
                    is_deleted: false
                }
            };

            const userProfile = await AuthModel.getUserDetails(whereCondition);

            if (!userProfile) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_userdetailsnot_found',
                    components: {}
                }, null);
            }

            const isSame = await bcrypt.compare(request.new_password, userProfile.password);

            if (isSame) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_user_newold_password_similar',
                    components: {}
                }, null);
            }

            if (request.new_password !== request.confirm_password) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_user_newconfirm_password_differt',
                    components: {}
                }, null);
            }

            const hashedPassword = await bcrypt.hash(request.new_password, 10); // 10 is salt rounds

            const updated = await AuthModel.updateUser({ id: userProfile.id }, { password: hashedPassword, reset_token: null, reset_token_expires: null });

            if (!updated) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_user_change_password_failed'
                }, null);
            }

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, {
                keyword: 'rest_keywords_user_change_password_success',
                components: {}
            }, updated);

        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: 'rest_keywords_keywords_internal_error', components: { error: err.message } }, null);
        }
    }

    static async changePassword(request: any, result: Response): Promise<void> {
        try {

            const whereCondition = {
                where: {
                    id: request.login_user_id,
                    is_active: true,
                    is_deleted: false
                }
            };

            const userProfile = await AuthModel.getUserDetails(whereCondition);

            if (!userProfile) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_userdetailsnot_found',
                    components: {}
                }, null);
            }

            const isOldMatch = await bcrypt.compare(request.old_password, userProfile.password);
            if (!isOldMatch) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_user_old_password_incorrect',
                    components: {}
                }, null);
            }

            const isSame = await bcrypt.compare(request.new_password, userProfile.password);
            if (isSame) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_user_newold_password_similar',
                    components: {}
                }, null);
            }

            if (request.new_password !== request.confirm_password) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_user_newconfirm_password_differt',
                    components: {}
                }, null);
            }

            const hashedPassword = await bcrypt.hash(request.new_password, 10);

            const updated = await AuthModel.updateUser({ id: userProfile.id }, { password: hashedPassword });

            if (!updated) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, {
                    keyword: 'rest_keywords_user_change_password_failed'
                }, null);
            }

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, {
                keyword: 'rest_keywords_user_change_password_success',
                components: {}
            }, updated);

        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: 'rest_keywords_keywords_internal_error', components: { error: err.message } }, null);
        }
    }
}