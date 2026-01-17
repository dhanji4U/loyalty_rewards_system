import { Request, Response } from "express";
import { AuthModel } from "../models/auth-model.js";
import CODE from "@config/codes.js";
import { checkValidationRules, decryption, sendResponse } from "@middleware/header-middleware.js";
import { changePasswordValidation, editProfileValidation, forgotPasswordValidation, loginValidation, registerValidation, resetPasswordTokenVerificationValidation, resetPasswordValidation } from '@user-validations';

export const userDetails = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const condition = { id: request.login_user_id, is_deleted: false };

    const userDetails = await AuthModel.getUserDetails({ where: condition });

    if (userDetails) {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.SUCCESS_CODE, { keyword: 'rest_keywords_user_data_successfound', components: {} }, userDetails);
    } else {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.NODATA_CODE, { keyword: 'rest_keywords_userdetailsnot_found', components: {} }, null);
    }
};

export const login = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, loginValidation);

    if (valid && valid.status) {
        return AuthModel.login(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const forgotPassword = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, forgotPasswordValidation);

    if (valid && valid.status) {
        return AuthModel.forgotPassword(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const updateProfile = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, editProfileValidation);

    if (valid && valid.status) {
        return AuthModel.updateProfile(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const logout = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    return AuthModel.logout(request, res);
};


export const resetPassword = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, resetPasswordValidation);

    if (valid && valid.status) {
        return AuthModel.resetPassword(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const resetPasswordTokenVerification = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, resetPasswordTokenVerificationValidation);

    if (valid && valid.status) {
        return AuthModel.resetPasswordTokenVerification(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};


export const changePassword = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, changePasswordValidation);

    if (valid && valid.status) {
        return AuthModel.changePassword(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};