import { Response } from "express";
import { Transaction, Prisma, FuelType } from "@prisma/client";
import moment from "moment";
import { logger } from "@utils/logger.js";
import { sendResponse } from "@middleware/header-middleware.js";
import CODES from "@config/codes.js";
import prisma, { getSingleDetails, singleInsert, singleUpdate } from "@config/prisma.js";
import { calculateRewardPoints, sendSMS, sendWhatsAppMessage } from "@config/common.js";
import momentTimezone from "moment-timezone";

interface TransactionListResult {
    items: {
        id: number;
        amount: number;
        fuel_type: 'PETROL' | 'DIESEL' | 'CNG';
        reward_points_generated: number;
        is_deleted: boolean;
        created_at: Date;
        updated_at: Date;
        customer: {
            id: number;
            name: string;
        };
        admin: {
            id: number;
            name: string;
        };
        petrol_pump: {
            id: number;
            name: string;
        };
    }[];
    currentRowCount: number;
    totalCount: number;
}


export class TransactionModel {
    // Function to get transaction details
    static async getTransactionDetails(args: Prisma.TransactionFindFirstArgs): Promise<Transaction | null> {
        try {
            const data = await getSingleDetails("transaction", {
                ...args,
                include: {
                    customer: {
                        select: { id: true, name: true, email: true }, // Customize as needed
                    },
                    admin: {
                        select: { id: true, name: true, email: true },
                    },
                    petrol_pump: {
                        select: { id: true, name: true, address: true },
                    },
                },
            });

            return data;
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return null;
        }
    }


    // Function to add a new transaction
    static async addTransaction(request: any, result: Response): Promise<void> {
        try {

            const rewardPoints = calculateRewardPoints(request.fuel_quantity);

            const transactionParam: Prisma.TransactionCreateInput = {
                customer: {
                    connect: { id: request.customer_id },
                },
                admin: {
                    connect: { id: request.admin_id },
                },
                petrol_pump: {
                    connect: { id: request.petrol_pump_id },
                },
                amount: request.amount,
                fuel_type: request.fuel_type,
                fuel_quantity: new Prisma.Decimal(request.fuel_quantity.toString()),
                reward_points_generated: rewardPoints,
                created_at: moment.utc(new Date()).toDate(),
                updated_at: moment.utc(new Date()).toDate(),
            };

            const newTransaction = await singleInsert("transaction", { data: transactionParam });

            if (newTransaction && newTransaction.id) {

                // Update Customer's balance and earnings
                await prisma.customer.update({
                    where: { id: request.customer_id },
                    data: {
                        total_earned: { increment: rewardPoints, },
                        current_balance: { increment: rewardPoints, },
                        updated_at: moment.utc(new Date()).toDate(),
                    },
                });

                // Fetch customer details to send SMS
                const customer = await prisma.customer.findUnique({
                    where: { id: request.customer_id },
                    select: {
                        name: true,
                        phone: true,
                        country_code: true,
                        total_earned: true
                    }
                });

                if (customer?.phone) {
                    const countryCode = (customer.country_code || '91').replace('+', '');
                    const fullPhone = `${countryCode}${customer.phone}`;

                    const timestamp = momentTimezone().tz("Asia/Kolkata").format('hh:mm A DD MMM YYYY');

                    // const timestamp = moment().format('hh:mm A DD MMM YYYY'); // Format: date + time in 12-hour format

                    // const fullPhone = `919408016672`; // For testing, replace with actual phone number

                    const message = `Hello ${customer.name}, you earned ${rewardPoints} points for your ₹${request.amount} ${request.fuel_type} purchase, at ${timestamp}. Total points: ${customer.total_earned}.

Thank you for your business!

Keep fueling! 😊

-----------

નમસ્તે ${customer.name}, તમે ₹${request.amount} ${request.fuel_type} ખરીદી માટે ${rewardPoints} પોઈન્ટ્સ કમાયા છે, ${timestamp} પર. કુલ પોઈન્ટ્સ: ${customer.total_earned}.

તમારા વ્યવસાય બદલ આભાર!

ઇંધણ ભરાવતા રહો! 😊

-----------

नमस्ते ${customer.name}, आपने ₹${request.amount} ${request.fuel_type} की खरीद पर ${rewardPoints} पॉइंट्स कमाए हैं, ${timestamp} पर। कुल पॉइंट्स: ${customer.total_earned}।

आपके व्यापार के लिए धन्यवाद!

ईंधन भराते रहें! 😊`;


                    try {
                        console.log(fullPhone, 'fullPhone');

                        sendWhatsAppMessage(fullPhone, 'HXcd3a2f33d62d46dc6ec5a5f1d38e59f7', { "order_number": "John", "date": "Your order is ready" });
                        // await sendWhatsAppMessage(fullPhone, message);
                        // await sendSMS(fullPhone, message, 0);
                    } catch (smsErr) {
                        console.warn('Transaction SMS failed:', smsErr);
                    }
                }

                const transactionDetails = await TransactionModel.getTransactionDetails({ where: { id: newTransaction.id }, });
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_transaction_add_succ", components: {} }, transactionDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_transaction_add_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to edit transaction details
    static async editTransaction(request: any, result: Response): Promise<void> {

        try {

            const oldTransaction = await TransactionModel.getTransactionDetails({
                where: { id: request.transaction_id }
            });

            const oldPoints = oldTransaction?.reward_points_generated || 0;
            const newPoints = calculateRewardPoints(request.amount);
            const pointsDiff = newPoints - oldPoints;

            const transactionParam: Prisma.TransactionUpdateInput = {
                customer: {
                    connect: { id: request.customer_id },
                },
                admin: {
                    connect: { id: request.admin_id },
                },
                petrol_pump: {
                    connect: { id: request.petrol_pump_id },
                },
                amount: request.amount,
                fuel_type: request.fuel_type,
                reward_points_generated: newPoints,
                updated_at: moment.utc(new Date()).toDate(),
            };

            const updateDetails = await singleUpdate("transaction", {
                where: { id: request.transaction_id },
                data: transactionParam,
            });

            if (updateDetails && updateDetails.id) {

                // Update Customer's balance and earnings
                await prisma.customer.update({
                    where: { id: request.customer_id },
                    data: {
                        total_earned: { increment: pointsDiff },
                        current_balance: { increment: pointsDiff },
                        updated_at: moment.utc(new Date()).toDate(),
                    },
                });

                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_transaction_edit_succ", components: {} }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_transaction_edit_fail", components: {} }, null);
            }

        } catch (error) {
            const err = error as Error;
            logger.error(err);

            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to delete a transaction (soft delete)
    static async deleteTransaction(request: any, result: Response): Promise<void> {
        try {
            const transactionDetails = await TransactionModel.getTransactionDetails({
                where: { id: request.transaction_id, is_deleted: false },
            });

            if (!transactionDetails) {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.NODATA_CODE, { keyword: "rest_keywords_transaction_not_found", components: {} }, null);
            }

            const updateDetails = await singleUpdate("transaction", {
                where: { id: transactionDetails.id },
                data: { is_deleted: true, updated_at: moment.utc(new Date()).toDate() },
            });

            if (updateDetails && updateDetails.id) {

                await prisma.customer.update({
                    where: { id: transactionDetails.customer_id },
                    data: {
                        total_earned: { decrement: transactionDetails.reward_points_generated },
                        current_balance: { decrement: transactionDetails.reward_points_generated },
                        updated_at: moment.utc(new Date()).toDate(),
                    },
                });

                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.SUCCESS_CODE, { keyword: "rest_keywords_transaction_delete_succ", components: {} }, updateDetails);
            } else {
                return sendResponse(request, result, CODES.SUCCESS_STATUS, CODES.ERROR_CODE, { keyword: "rest_keywords_transaction_delete_fail", components: {} }, null);
            }
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(request, result, CODES.INTERNAL_ERROR, CODES.ERROR_CODE, { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } }, null);
        }
    }

    // Function to get a list of transactions with pagination
    static async getTransactions(request: any, result: Response): Promise<void> {
        try {
            const page = request.page || 1;
            const limit = request.limit || 10;
            const skip = (page - 1) * limit;

            // const allowedFuelTypes = ['PETROL', 'DIESEL', 'CNG'];

            // const isValidFuelType = allowedFuelTypes.includes(request.search?.toUpperCase());

            // const search = request.search?.trim() || "";
            // const searchNumber = Number(search);
            // const isValidNumber = !isNaN(searchNumber) && isFinite(searchNumber);

            // const isValidDate = !isNaN(new Date(search).getTime());

            // console.log(` Valid Number: ${isValidNumber}, Search Number: ${searchNumber}`);


            // const whereCondition: Prisma.TransactionWhereInput = {
            //     is_deleted: false,
            //     ...(request.customer_id && {
            //         customer_id: request.customer_id,
            //     }),
            //     ...(request.search && {
            //         OR: [
            //             {
            //                 customer: {
            //                     name: {
            //                         contains: request.search,
            //                         mode: "insensitive",
            //                     },
            //                 },
            //             },
            //             {
            //                 admin: {
            //                     name: {
            //                         contains: request.search,
            //                         mode: "insensitive",
            //                     },
            //                 },
            //             },
            //             {
            //                 petrol_pump: {
            //                     name: {
            //                         contains: request.search,
            //                         mode: "insensitive",
            //                     },
            //                 },
            //             },
            //             ...(isValidFuelType
            //                 ? [{
            //                     fuel_type: {
            //                         equals: request.search.toUpperCase(), // safe cast
            //                     },
            //                 }]
            //                 : []),
            //             ...(isValidNumber ? [
            //                 { amount: { equals: searchNumber } },
            //                 { fuel_quantity: { equals: searchNumber } },
            //             ] : []),
            //             ...(isNaN(Date.parse(request.search)) ? [] : [
            //                 {
            //                     created_at: {
            //                         gte: new Date(request.search),
            //                     },
            //                 },
            //             ]),
            //         ],
            //     }),
            // };

            const search = request.search?.trim();
            const isValidNumber = !isNaN(Number(search));
            const searchNumber = isValidNumber ? Number(search) : null;
            const searchLower = search?.toLowerCase();

            const isValidDate = !isNaN(new Date(search).getTime());

            const fuelTypes = ["PETROL", "DIESEL", "CNG"];
            const matchedFuelTypes = fuelTypes.filter((type) =>
                type.toLowerCase().includes(searchLower)
            );

            const orConditions: Prisma.TransactionWhereInput[] = [];

            if (search) {
                // String-based matching
                orConditions.push(
                    {
                        customer: {
                            name: {
                                contains: search,
                                mode: "insensitive",
                            },
                        },
                    },
                    {
                        admin: {
                            name: {
                                contains: search,
                                mode: "insensitive",
                            },
                        },
                    },
                    {
                        petrol_pump: {
                            name: {
                                contains: search,
                                mode: "insensitive",
                            },
                        },
                    }
                );

                // Enum-based matching
                matchedFuelTypes.forEach((type) =>
                    orConditions.push({
                        fuel_type: {
                            equals: type as FuelType, // cast to enum
                        },
                    })
                );

                // Numeric fields
                if (isValidNumber && searchNumber !== null) {
                    orConditions.push(
                        { amount: { equals: searchNumber } },
                        { fuel_quantity: { equals: searchNumber } }
                    );
                }

                // Date only if valid
                if (isValidDate) {
                    const parsedDate = new Date(search);
                    orConditions.push({
                        created_at: {
                            gte: parsedDate,
                            lt: new Date(parsedDate.getTime() + 24 * 60 * 60 * 1000), // 1-day range
                        },
                    });
                }
            }

            const whereCondition: Prisma.TransactionWhereInput = {
                is_deleted: false,
                ...(request.customer_id && { customer_id: request.customer_id }),
                ...(orConditions.length > 0 && { OR: orConditions }),
            };

            const [items, currentRowCount, totalCount] = await Promise.all([
                prisma.transaction.findMany({
                    where: whereCondition,
                    skip,
                    take: limit,
                    orderBy: { created_at: "desc" },
                    include: {
                        customer: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        admin: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        petrol_pump: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                }),
                prisma.transaction.count({ where: whereCondition }),
                prisma.transaction.count({
                    where: {
                        is_deleted: false, ...(request.customer_id && {
                            customer_id: request.customer_id,
                        }),
                    }
                }),
            ]);

            const response: TransactionListResult = {
                items,
                currentRowCount,
                totalCount,
            };

            return sendResponse(
                request,
                result,
                CODES.SUCCESS_STATUS,
                CODES.SUCCESS_CODE,
                { keyword: "rest_keywords_transaction_get_succ", components: {} },
                response
            );
        } catch (error) {
            const err = error as Error;
            logger.error(err);
            return sendResponse(
                request,
                result,
                CODES.INTERNAL_ERROR,
                CODES.ERROR_CODE,
                { keyword: "rest_keywords_keywords_internal_error", components: { error: err.message } },
                null
            );
        }
    }

}