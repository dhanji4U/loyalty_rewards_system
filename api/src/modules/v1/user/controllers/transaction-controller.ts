import { Request, Response } from "express";
import CODE from "@config/codes.js";
import { checkValidationRules, decryption, sendResponse } from "@middleware/header-middleware.js";
import { addTransactionValidation, deleteTransactionValidation, editTransactionValidation, getTransactionsValidation } from '@user-validations';
import { TransactionModel } from "../models/transaction-model.js";

export const addTransaction = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, addTransactionValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return TransactionModel.addTransaction(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const getTransactions = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, getTransactionsValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return TransactionModel.getTransactions(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);

};

export const getTransactionDetails = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const condition = { id: request.transaction_id, is_deleted: false };

    const transactionDetails = await TransactionModel.getTransactionDetails({ where: condition });

    if (transactionDetails) {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.SUCCESS_CODE, { keyword: 'rest_keywords_transaction_data_successfound', components: {} }, transactionDetails);
    } else {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.NODATA_CODE, { keyword: 'rest_keywords_transactiondetails_not_found', components: {} }, null);
    }
};

export const editTransaction = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, editTransactionValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return TransactionModel.editTransaction(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};


export const deleteTransaction = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, deleteTransactionValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return TransactionModel.deleteTransaction(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};