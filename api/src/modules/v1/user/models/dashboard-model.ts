import { Response } from "express";
import moment from "moment";
import { logger } from "@utils/logger.js";
import { sendResponse } from "@middleware/header-middleware.js";
import CODES from "@config/codes.js";
import prisma from "@config/prisma.js";

export class DashboardModel {

    // Function to get a list of customers with pagination
    static async getCounts(request: any, result: Response): Promise<void> {

        try {

            let dateFilter: { created_at?: any } = {};

            if (request.start_date && request.end_date && request.start_date != '' && request.end_date != '') {
                const startDate = moment(request.start_date).startOf('day').toDate();
                const endDate = moment(request.end_date).endOf('day').toDate();

                dateFilter.created_at = {
                    gte: startDate,
                    lte: endDate,
                };
            }

            const [
                totalCustomers,
                totalRedemptions,
                totalPointsRedeemed,
                totalPumps,
                todayRedemptions,
                totalCustomerBalance,
                totalAdmins,
                totalTransactions
            ] = await Promise.all([
                prisma.customer.count({
                    where: {
                        is_deleted: false,
                        ...dateFilter
                    }
                }),

                prisma.redemption.count({
                    where: {
                        is_deleted: false,
                        ...dateFilter
                    }
                }),

                prisma.redemption.aggregate({
                    _sum: { points_redeemed: true },
                    where: {
                        is_deleted: false,
                        ...dateFilter
                    }
                }),

                prisma.petrolPump.count({
                    where: {
                        is_deleted: false,
                        ...dateFilter
                    }
                }),

                prisma.redemption.count({
                    where: {
                        is_deleted: false,
                        ...dateFilter
                    }
                }),

                prisma.customer.aggregate({
                    _sum: { current_balance: true },
                    where: {
                        is_deleted: false,
                        ...dateFilter
                    }
                }),

                prisma.admin.count({
                    where: {
                        role: 'SUBADMIN',
                        is_deleted: false,
                        ...dateFilter
                    }
                }),

                prisma.transaction.count({
                    where: {
                        is_deleted: false,
                        ...dateFilter
                    }
                })
            ]);

            const data = {
                totalCustomers,
                totalRedemptions,
                totalPointsRedeemed: totalPointsRedeemed._sum.points_redeemed || 0,
                totalPumps,
                todayRedemptions,
                totalCustomerBalance: totalCustomerBalance._sum.current_balance || 0,
                totalAdmins,
                totalTransactions
            };

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_dashboard_counts_fetch_success", components: {} }, data);
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    static async getSettings(request: any, result: Response): Promise<void> {
        try {
            const settings = await prisma.settings.findMany();

            const settingsObject = settings.reduce((acc, setting) => {
                acc[setting.key] = setting.value;
                return acc;
            }, {} as Record<string, string>);

            return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, {
                keyword: "rest_keywords_settings_fetch_success",
                components: {}
            }, settingsObject);

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, {
                keyword: "rest_keywords_internal_error",
                components: { error: err.message }
            }, null);
        }
    }


    static async editSettings(req: any, res: Response): Promise<void> {
        try {
            const { settings } = req;

            if (!Array.isArray(settings) || settings.length === 0) {
                return sendResponse(req, res, CODES.SUCCESS_CODE, CODES.ERROR_CODE, {
                    keyword: "rest_keywords_invalid_settings_payload"
                }, null);
            }

            const updatePromises = settings.map(({ title, value }) =>
                prisma.settings.upsert({
                    where: { key: title },
                    update: { value },
                    create: { key: title, value }
                })
            );

            await Promise.all(updatePromises);

            return sendResponse(req, res, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, {                keyword: "rest_keywords_settings_update_success",
                components: {}
            }, settings);

        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(req, res, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, {
                keyword: "rest_keywords_internal_error",
                components: { error: err.message }
            }, null);
        }
    }

}