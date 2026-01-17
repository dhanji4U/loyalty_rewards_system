import { Request, Response } from "express";
import AWS from "aws-sdk";

import CODE from "@config/codes.js";
import { checkValidationRules, decryption, sendResponse } from "@middleware/header-middleware.js";
import { addCustomerValidation, blockUnblockCustomerValidation, deleteCustomerValidation, editCustomerValidation, getCustomersValidation } from '@user-validations';
import { CustomerModel } from "../models/customer-model.js";
import { GLOBALS } from "@config/constants.js";

const s3 = new AWS.S3({
    region: GLOBALS.S3_BUCKET_REGION,
    accessKeyId: GLOBALS.S3_BUCKET_KEY,
    secretAccessKey: GLOBALS.S3_BUCKET_SECRET,
});

export const addCustomer = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, addCustomerValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return CustomerModel.addCustomer(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const getCustomers = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, getCustomersValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return CustomerModel.getCustomers(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);

};

export const getCustomerDetails = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const condition = { id: request.customer_id, is_deleted: false };

    const customerDetails = await CustomerModel.getCustomerDetails({ where: condition });

    if (customerDetails) {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.SUCCESS_CODE, { keyword: 'rest_keywords_customer_data_successfound', components: {} }, customerDetails);
    } else {
        return sendResponse(request, res, CODE.SUCCESS_STATUS, CODE.NODATA_CODE, { keyword: 'rest_keywords_customerdetails_not_found', components: {} }, null);
    }
};

export const editCustomer = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, editCustomerValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return CustomerModel.editCustomer(request, res);
    }

    // Type check to ensure `valid` is a ValidatorResult before accessing `valid.error`
    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    // Handle the case where `valid` is `false` (in case of unexpected error)
    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};


export const deleteCustomer = async (req: Request, res: Response) => {
    const request: any = await decryption(req);

    console.log(request);

    const valid = await checkValidationRules(request, deleteCustomerValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return CustomerModel.deleteCustomer(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const blockUnblockCustomer = async (req: Request, res: Response) => {

    const request: any = await decryption(req);

    const valid = await checkValidationRules(request, blockUnblockCustomerValidation);

    if (valid && valid.status) {  // Type guard to check if 'valid' is a ValidatorResult
        return CustomerModel.blockUnblockCustomer(request, res);
    }

    if (valid && !valid.status) {
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: valid.error } }, null);
    }

    return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: 'rest_keywords_validation_error', components: { error: 'Unknown error occurred' } }, null);
};

export const generatePresignedUrl = async (req: Request, res: Response) => {

    try {

        const request: any = await decryption(req); // optional

        const { fileName, fileType, folder } = request;

        if (!fileName || !fileType || !folder) {
            return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: "rest_keywords_validation_error", components: { error: "fileName and fileType are required" }, }, null);
        }

        const extension = fileName.split('.').pop();

        const key = `${Date.now()}${Math.floor(Math.random() * 1000)}.${extension}`;

        const params = {
            Bucket: GLOBALS.S3_BUCKET_NAME,
            Key: `${folder}/${key}`,
            Expires: 60,
            ContentType: fileType,
        };

        const uploadURL = await s3.getSignedUrlPromise("putObject", params);

        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.SUCCESS_CODE, { keyword: "rest_keywords_presigned_url_success", components: {}, }, { uploadURL, key });

    } catch (error: any) {
        console.error("Presigned URL Error:", error);
        return sendResponse(req, res, CODE.SUCCESS_STATUS, CODE.ERROR_CODE, { keyword: "rest_keywords_presigned_url_failed", components: { error: error.message }, }, null);
    }
};