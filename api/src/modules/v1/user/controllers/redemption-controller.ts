import { Request, Response } from "express";
import CODE from "@config/codes.js";
import { checkValidationRules, decryption, sendResponse } from "@middleware/header-middleware.js";
import { addRedemptionRequestValidation, addRedemptionValidation, changeRedemptionRequestStatusValidation, deleteRedemptionRequestValidation, deleteRedemptionValidation, editRedemptionRequestValidation, getRedemptionRequestsValidation, getRedemptionsValidation } from '@user-validations';
import { RedemptionModel } from "../models/redemption-model.js";

export const addRedemptionRequest = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, addRedemptionRequestValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return RedemptionModel.addRedemptionRequest(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const getRedemptionRequests = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, getRedemptionRequestsValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return RedemptionModel.getRedemptionRequests(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);

};

export const getRedemptionRequestDetails = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const condition = { id: request.transaction_id, is_deleted: false };

    const transactionDetails = await RedemptionModel.getRedemptionRequestDetails({ where: condition });

    if (transactionDetails) {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.SUCCESS_CODE, { keyword: 'rest_keywords_transaction_data_successfound', components: {} }, transactionDetails);
    } else {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.NODATA_CODE, { keyword: 'rest_keywords_transactiondetails_not_found', components: {} }, null);
    }
};

export const editRedemptionRequest = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, editRedemptionRequestValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return RedemptionModel.editRedemptionRequest(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};


export const deleteRedemptionRequest = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, deleteRedemptionRequestValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return RedemptionModel.deleteRedemptionRequest(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};


export const changeRedemptionRequestStatus = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, changeRedemptionRequestStatusValidation);

    if (valid && valid.status) {
        return RedemptionModel.changeRedemptionRequestStatus(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

// Add Redemption
export const addRedemption = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, addRedemptionValidation);

    if (valid && valid.status) {
        return RedemptionModel.addRedemptionByAdmin(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

// Get Redemptions
export const getRedemptions = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, getRedemptionsValidation);

    if (valid && valid.status) {
        return RedemptionModel.getRedemptions(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

// Delete Redemption
export const deleteRedemption = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, deleteRedemptionValidation);

    if (valid && valid.status) {
        return RedemptionModel.deleteRedemption(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};
