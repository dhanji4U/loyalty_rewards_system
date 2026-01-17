import { Request, Response } from "express";
import CODE from "@config/codes.js";
import { checkValidationRules, decryption, sendResponse } from "@middleware/header-middleware.js";
import { addSubAdminValidation, blockUnblockSubAdminValidation, deleteSubAdminValidation, editSubAdminValidation, getSubAdminsValidation } from '@user-validations';
import { SubAdminModel } from "../models/subadmin-model.js";

export const addSubAdmin = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, addSubAdminValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return SubAdminModel.addSubAdmin(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const getSubAdmins = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, getSubAdminsValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return SubAdminModel.getSubAdmins(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const getSubAdminModules = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    return SubAdminModel.getSubAdminModules(request, res);
};

export const getSubAdminDetails = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const condition = { id: request.subadmin_id, is_deleted: false };

    const SubAdminDetails = await SubAdminModel.getSubAdminDetails({ where: condition });

    if (SubAdminDetails) {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.SUCCESS_CODE, { keyword: 'rest_keywords_SubAdmin_data_successfound', components: {} }, SubAdminDetails);
    } else {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.NODATA_CODE, { keyword: 'rest_keywords_SubAdmindetails_not_found', components: {} }, null);
    }
};

export const editSubAdmin = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, editSubAdminValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return SubAdminModel.editSubAdmin(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};


export const deleteSubAdmin = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, deleteSubAdminValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return SubAdminModel.deleteSubAdmin(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const blockUnblockSubAdmin = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, blockUnblockSubAdminValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return SubAdminModel.blockUnblockSubAdmin(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};