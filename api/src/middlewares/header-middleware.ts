import { NextFunction, Request, Response } from "express";
import cryptoLib from "cryptlib";
import cryptoJS from "crypto-js";
import i18next from "i18next";
import Joi from 'joi';
import jwt, { JwtPayload } from 'jsonwebtoken';

import { GLOBALS } from "config/constants.js";
import en from "../languages/en-language.js";
import { logger } from "utils/logger.js";
import CODES from "config/codes.js";
import { getSingleDetails } from "config/prisma.js";

const shaKey = cryptoLib.getHashSha256(GLOBALS.KEY, 32);

const ADMIN_KEY = cryptoJS.enc.Utf8.parse(GLOBALS.ADMIN_KEY);
const ADMIN_IV = cryptoJS.enc.Utf8.parse(GLOBALS.ADMIN_IV);

interface ValidatorResult {
    status: boolean;
    error?: string;
}

interface ResultObj {
    code: number;
    message: string;
    data?: any;
}

interface ResponseMessage {
    keyword: string;
    components?: object;
}

// Initialize i18next with translations
i18next.init({
    lng: "en", // Default language
    fallbackLng: "en",
    resources: {
        en: { translation: en },
    },
});


const bypassMethod = ["signup", "otp_verify", "otp_resend", "login", "forgot_password", "country_list", "reset_password", "master_category", "send_notification", "faq_list", "reset_password_token_verification", "get_lang_message", "cryptojs_request_decryption"];

let accessLevel: string;

// Function to extract the language from the header before every request
export async function extractHeaderLanguage(req: Request, res: Response, next: NextFunction) {
    try {
        const acceptLanguageHeader = req.headers["accept-language"];

        let language = acceptLanguageHeader && acceptLanguageHeader !== "en-GB,en-US;q=0.9,en;q=0.8" ? acceptLanguageHeader : "en";

        req.lang = language;

        accessLevel = (req.headers["access-level"] != undefined && req.headers["access-level"] != "") ? req.headers["access-level"] as string : '0';

        // Set language dynamically
        i18next.changeLanguage(language);

        next();
    } catch (error) {
        logger.error(error);
    }
}

// Function to validate the API key before every request
export async function validateHeaderApiKey(req: Request, res: Response, next: NextFunction) {
    try {
        const apiKey = req.headers["api-key"] as string;

        if (apiKey) {

            const decryptedApiKey = accessLevel !== '0'
                ? cryptoJS.AES.decrypt(apiKey, ADMIN_KEY, { iv: ADMIN_IV }).toString(cryptoJS.enc.Utf8)
                : cryptoLib.decrypt(apiKey, shaKey, GLOBALS.IV);

            if (decryptedApiKey === GLOBALS.API_KEY) {
                next();
            } else {
                return sendResponse(req, res, CODES.UNAUTHORIZED, CODES.INVALID_CODE, { keyword: "rest_keywords_invalid_api_key", components: {} }, null);
            }

        } else {
            return sendResponse(req, res, CODES.UNAUTHORIZED, CODES.INVALID_CODE, { keyword: "rest_keywords_invalid_api_key", components: {} }, null);
        }
    } catch (error) {
        logger.error(error);
        return sendResponse(req, res, CODES.INTERNAL_ERROR, CODES.INVALID_CODE, { keyword: "rest_keywords_keywords_internal_error", components: {} }, null);
    }
}


// Function to validate the token of any user before every request
export async function validateHeaderToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const headerToken: string = req.headers.token as string || '';
        const pathData: string[] = req.path.split('/');
        const index: number = (accessLevel !== '0') ? 3 : 2;

        // Bypass check
        if (bypassMethod.indexOf(pathData[index]) !== -1) {
            next();
        } else {

            if (!headerToken || headerToken === '' || (req.headers['token'] && req.headers['token'] === '')) {
                return sendResponse(req, res, CODES.UNAUTHORIZED, CODES.INVALID_CODE, { keyword: 'rest_keywords_token_not_found', components: {} }, null);
            }

            const decryptedToken = accessLevel !== '0'
                ? cryptoJS.AES.decrypt(headerToken, ADMIN_KEY, { iv: ADMIN_IV }).toString(cryptoJS.enc.Utf8)
                : cryptoLib.decrypt(req.headers['token'] as string, shaKey, GLOBALS.IV);

            const decoded = jwt.verify(decryptedToken, GLOBALS.JWT_SECRET);

            if (typeof decoded === 'object' && decoded !== null && 'id' in decoded) {
                req.login_user = decoded;
                req.login_user_id = (decoded as JwtPayload).id;
                req.login_user_role = (decoded as JwtPayload).role;
                next();
            } else {
                return sendResponse(req, res, CODES.UNAUTHORIZED, CODES.INVALID_CODE, { keyword: 'rest_keywords_tokeninvalid', components: {} }, null);
            }
        }
    } catch (error) {
        logger.error(error);
        return sendResponse(req, res, CODES.INTERNAL_ERROR, CODES.INVALID_CODE, { keyword: 'rest_keywords_tokeninvalid', components: {} }, null);
    }
}


// Function to send response
export async function sendResponse(req: Request, res: Response, statusCode: number, responseCode: number, responseMessage: ResponseMessage, responseData: any) {
    try {
        const formedMsg = await getMessage(req.lang, responseMessage.keyword, responseMessage.components);

        const resultObj: ResultObj = { code: responseCode, message: formedMsg };

        if (responseData !== null) {
            resultObj.data = responseData;
        }

        const response = await encryption(resultObj);

        res.status(statusCode).json(response);
    } catch (error) {
        logger.error(error);
    }
}

// Function to get message from the language file
export async function getMessage(requestLanguage: string, keywords: string, components: any): Promise<string> {
    try {

        // Set language before translation (await the change)
        await i18next.changeLanguage(requestLanguage);

        // If there is a validation error, use the error message directly
        if (components.error) {
            // The error message from Joi can be directly used as a translation key
            const errorKey = components.error
                .toLowerCase()          // Ensure it's lowercase
                .replace(/\s+/g, '_')    // Replace spaces with underscores
                .replace(/[":]/g, '');   // Remove quotes or colons

            // Directly return the translation based on the error key
            return i18next.t(errorKey, components) as string;  // Translate using the error key
        }

        // Default case: Translate using the regular keywords
        return i18next.t(keywords, components) as string;

    } catch (error) {
        logger.error(error);
        return 'error';
    }
}

// Function to encrypt the request body
export async function encryption(req: any): Promise<string | null> {
    try {

        return accessLevel !== "0"
            ? cryptoJS.AES.encrypt(JSON.stringify(req), ADMIN_KEY, { iv: ADMIN_IV }).toString()
            : cryptoLib.encrypt(JSON.stringify(req), shaKey, GLOBALS.IV);

    } catch (error) {
        logger.error(error);
        return null;
    }
}

// Function to decrypt the request body
export async function decryption(req: Request): Promise<{ [key: string]: any }> {
    try {
        let decryptedBody: string | undefined;

        // If the request body is not empty
        if (Object.keys(req.body).length !== 0) {

            decryptedBody = (accessLevel !== '0')
                ? cryptoJS.AES.decrypt(req.body, ADMIN_KEY, { iv: ADMIN_IV }).toString(cryptoJS.enc.Utf8)
                : cryptoLib.decrypt(req.body, shaKey, GLOBALS.IV);
        }

        // Parse the decrypted body or set as an empty object
        const parsedBody = (decryptedBody !== undefined) ? JSON.parse(decryptedBody) : {};

        // Construct the request object
        const request = {
            lang: req.lang,
            login_user: req.login_user,
            login_user_id: req.login_user_id,
            login_user_role: req.login_user_role,
            ...parsedBody
        };

        return request;

    } catch (error) {
        logger.error(error);
        return {};
    }
}

// Function to check validation rules
export const checkValidationRules = async (request: Record<string, any>, rules: Joi.ObjectSchema): Promise<ValidatorResult | false> => {
    try {
        const validator: ValidatorResult = { status: true };

        // Validate the request body using Joi schema
        const { error } = rules.validate(request);

        // If validation fails
        if (error) {
            validator.status = false;
            // Grab the first error message from Joi
            validator.error = error.details[0].message;
        }

        return validator;
    } catch (error) {
        logger.error(error);
        return false;
    }
};