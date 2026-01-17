// Define types for the CODES object
export interface Codes {
    SUCCESS_STATUS: number;
    VALIDATION_ERROR: number;
    UNAUTHORIZED: number;
    INACTIVE: number;
    NOT_FOUND: number;
    INTERNAL_ERROR: number;
    SERVICE_UNAVAILABLE: number;

    INVALID_CODE: number;
    ERROR_CODE: number;
    SUCCESS_CODE: number;
    NODATA_CODE: number;
    ACCOUNT_INACTIVE: number;
    PHONE_UNVERIFIED: number;
    EMAIL_UNVERIFIED: number;
    INVALID_SOCIAL: number;
    SOCIAL_LOGIN: number;
}

// Define the actual CODES object
const CODES: Codes = {
    SUCCESS_STATUS: 200,
    VALIDATION_ERROR: 400,
    UNAUTHORIZED: 401,
    INACTIVE: 403,
    NOT_FOUND: 404,
    INTERNAL_ERROR: 500,
    SERVICE_UNAVAILABLE: 501,

    INVALID_CODE: -1,
    ERROR_CODE: 0,
    SUCCESS_CODE: 1,
    NODATA_CODE: 2,
    ACCOUNT_INACTIVE: 3,
    PHONE_UNVERIFIED: 4,
    EMAIL_UNVERIFIED: 5,
    INVALID_SOCIAL: 11,
    SOCIAL_LOGIN: 12,
};

export default CODES;
