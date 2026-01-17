import Joi from 'joi';

// OTP Verification Validation
export const otpVerificationValidation = Joi.object({
  user_id: Joi.required(),
  type: Joi.string().valid('after_signup', 'after_edit', 'after_forgot', 'after_login').required(),
  otp_code: Joi.number().required(),
  email: Joi.string().email().when('type', { is: 'after_edit', then: Joi.required() }),
  country_code: Joi.string().when('type', { is: 'after_edit', then: Joi.required() }),
  phone: Joi.string().when('type', { is: 'after_edit', then: Joi.required() })
}).unknown(true);  // Allow unknown properties

// OTP Resend Validation
export const otpResendValidation = Joi.object({
  user_id: Joi.required()
}).unknown(true);  // Allow unknown properties

// Register Validation
export const registerValidation = Joi.object({
  login_type: Joi.string().required(),
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  phone: Joi.string().required(),
  country_code: Joi.string().required(),
  latitude: Joi.string(),
  longitude: Joi.string(),
  address: Joi.string(),
}).unknown(true);  // Allow unknown properties

// Login Validation
export const loginValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
}).unknown(true);  // Allow unknown properties

// Forgot Password Validation
export const forgotPasswordValidation = Joi.object({
  email: Joi.string().email().required()
}).unknown(true);  // Allow unknown properties

// Reset Password Validation
export const resetPasswordValidation = Joi.object({
  reset_token: Joi.required(),
  new_password: Joi.string().required(),
  confirm_password: Joi.string().valid(Joi.ref('new_password')).required()
}).unknown(true);  // Allow unknown properties

// Reset Password Validation
export const resetPasswordTokenVerificationValidation = Joi.object({
  reset_token: Joi.required(),
}).unknown(true);  // Allow unknown properties

// Change Password Validation
export const changePasswordValidation = Joi.object({
  old_password: Joi.string().required(),
  new_password: Joi.string().required(),
  confirm_password: Joi.string().valid(Joi.ref('new_password')).required()
}).unknown(true);  // Allow unknown properties

// Edit Profile Validation
export const editProfileValidation = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().optional(),
  country_code: Joi.string().optional(),
  phone: Joi.string().optional(),
  profile_image: Joi.string().optional()
}).unknown(true);  // Allow unknown properties

// Validation schemas for customer operations
export const addCustomerValidation = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().optional().allow(null, ""),
  phone: Joi.string(),
  country_code: Joi.string(),
  profile_image: Joi.string().optional().allow(null, ""),
}).unknown(true); // Allow unknown properties

export const editCustomerValidation = Joi.object({
  customer_id: Joi.number().required(),
  name: Joi.string().optional(),
  email: Joi.string().email().optional().allow(null, ""),
  phone: Joi.string().optional(),
  country_code: Joi.string().optional().allow(null, ""),
  profile_image: Joi.string().optional().allow(null, ""),
}).unknown(true); // Allow unknown properties

export const deleteCustomerValidation = Joi.object({
  customer_id: Joi.number().required(),
}).unknown(true); // Allow unknown properties

export const blockUnblockCustomerValidation = Joi.object({
  customer_id: Joi.number().required(),
  status: Joi.boolean().required(),
}).unknown(true); // Allow unknown properties

export const getCustomersValidation = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).optional().default(10),
  name: Joi.string().optional().allow(""),
  email: Joi.string().email().optional().allow(""),
  phone: Joi.string().optional().allow(""),
}).unknown(true); // Allow unknown properties

export const addSubAdminValidation = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string(),
  country_code: Joi.string(),
  role: Joi.string().valid("SUBADMIN", "ADMIN").default("SUBADMIN"),
  profile_image: Joi.string().optional().allow(null, ""),
  permissions: Joi.object()
    .min(1) // At least one module
    .pattern(
      Joi.string(), // Any module name
      Joi.object().min(1) // At least one action (view/add/edit/delete)
    )
    .required()
    .messages({
      "object.base": "Permissions must be an object",
      "object.min": "At least one module with actions is required",
    }),
}).unknown(true);


export const editSubAdminValidation = Joi.object({
  subadmin_id: Joi.number().required(),
  name: Joi.string(),
  email: Joi.string().email(),
  password: Joi.string().optional().allow(null, ""),
  phone: Joi.string(),
  country_code: Joi.string(),
  role: Joi.string().valid("SUBADMIN", "ADMIN").optional(),
  permissions: Joi.object()
    .min(1) // At least one module
    .pattern(
      Joi.string(), // Any module name
      Joi.object().min(1) // At least one action (view/add/edit/delete)
    )
    .required()
    .messages({
      "object.base": "Permissions must be an object",
      "object.min": "At least one module with actions is required",
    }), profile_image: Joi.string().optional().allow(null, ""),
}).unknown(true);

export const deleteSubAdminValidation = Joi.object({
  subadmin_id: Joi.number().required(),
}).unknown(true);

export const blockUnblockSubAdminValidation = Joi.object({
  subadmin_id: Joi.number().required(),
  status: Joi.boolean().required(),
}).unknown(true);

export const getSubAdminsValidation = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).optional().default(10),
  name: Joi.string().optional().allow(""),
  email: Joi.string().email().optional().allow(""),
  phone: Joi.string().optional().allow(""),
}).unknown(true);

export const addTransactionValidation = Joi.object({
  customer_id: Joi.number().required(),
  admin_id: Joi.number().required(),
  petrol_pump_id: Joi.number().required(),
  amount: Joi.number().positive().required().messages({
    "number.base": "Amount must be a number",
    "number.positive": "Amount must be greater than 0",
    "any.required": "Amount is required",
  }),
  fuel_type: Joi.string().valid("PETROL", "DIESEL", "CNG").required().messages({
    "any.only": "Fuel type must be either PETROL or DIESEL or CNG",
    "any.required": "Fuel type is required",
  }),
}).unknown(true);

export const editTransactionValidation = Joi.object({
  transaction_id: Joi.number().required(),

  customer_id: Joi.number().optional(),
  admin_id: Joi.number().optional(),
  petrol_pump_id: Joi.number().optional(),
  amount: Joi.number().positive().optional(),
  fuel_type: Joi.string().valid("PETROL", "DIESEL", "CNG").optional(),
}).unknown(true);

export const deleteTransactionValidation = Joi.object({
  transaction_id: Joi.number().required(),
}).unknown(true);


export const getTransactionsValidation = Joi.object({
  page: Joi.number().min(1).optional().default(1),
  limit: Joi.number().min(1).optional().default(10),

  customer_id: Joi.number().optional(),
  admin_id: Joi.number().optional(),
  petrol_pump_id: Joi.number().optional(),
  fuel_type: Joi.string().valid("PETROL", "DIESEL").optional(),
}).unknown(true);

export const addRedemptionRequestValidation = Joi.object({
  customer_id: Joi.number().required(),
  requested_by_id: Joi.number().required(), // sub-admin creating request
  petrol_pump_id: Joi.number().required(),
  points_requested: Joi.number().positive().required().messages({
    "number.base": "Points requested must be a number",
    "number.positive": "Points requested must be greater than 0",
    "any.required": "Points requested is required",
  }),
  reward_type: Joi.string().valid("Cashback", "Coupon").optional(), // based on your schema
}).unknown(true);

export const editRedemptionRequestValidation = Joi.object({
  redemption_request_id: Joi.number().required(), // RedemptionRequest ID
  customer_id: Joi.number().optional(),
  requested_by_id: Joi.number().optional(),
  approved_by_id: Joi.number().optional(),
  petrol_pump_id: Joi.number().optional(),
  points_requested: Joi.number().positive().optional(),
  reward_type: Joi.string().valid("Cashback", "Coupon").optional(),
  status: Joi.string().valid("PENDING", "APPROVED", "REJECTED").optional(),
  approved_at: Joi.date().optional(),
}).unknown(true);

export const deleteRedemptionRequestValidation = Joi.object({
  redemption_request_id: Joi.number().required(), // RedemptionRequest ID
}).unknown(true);

export const changeRedemptionRequestStatusValidation = Joi.object({
  redemption_request_id: Joi.number().required(), // RedemptionRequest ID
  status: Joi.string().valid("APPROVED", "REJECTED"),
  reason: Joi.string().optional(),
}).unknown(true);

export const getRedemptionRequestsValidation = Joi.object({
  page: Joi.number().min(1).optional().default(1),
  limit: Joi.number().min(1).optional().default(10),
  search: Joi.string().allow("").optional(),
  status: Joi.string().valid("PENDING", "APPROVED", "REJECTED").optional(),
  petrol_pump_id: Joi.number().optional(),
  customer_id: Joi.number().optional(),
  requested_by_id: Joi.number().optional(),
  approved_by_id: Joi.number().optional(),
}).unknown(true);

// POST - Add Redemption
export const addRedemptionValidation = Joi.object({
  customer_id: Joi.number().required(),
  petrol_pump_id: Joi.number().required(),
  points_redeemed: Joi.number().positive().required().messages({
    "number.base": "Points redeemed must be a number",
    "number.positive": "Points redeemed must be greater than 0",
    "any.required": "Points redeemed is required",
  }),
  reward_type: Joi.string().valid("Cashback", "Coupon").optional()
}).unknown(true);

// GET - List Redemptions
export const getRedemptionsValidation = Joi.object({
  page: Joi.number().min(1).optional().default(1),
  limit: Joi.number().min(1).optional().default(10),
  search: Joi.string().allow("").optional(),
  petrol_pump_id: Joi.number().optional(),
  customer_id: Joi.number().optional(),
  admin_id: Joi.number().optional()
}).unknown(true);

// DELETE - Soft Delete Redemption
export const deleteRedemptionValidation = Joi.object({
  redemption_id: Joi.number().required()
}).unknown(true);
