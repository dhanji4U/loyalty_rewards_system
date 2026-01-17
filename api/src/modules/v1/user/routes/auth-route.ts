import { Router } from "express";
import { changePassword, forgotPassword, login, logout, resetPassword, resetPasswordTokenVerification, updateProfile, userDetails, } from "@user-controllers/auth-controller.js";

const router = Router();

// users route
router.post('/login', login);
router.get('/user_details', userDetails);
router.post('/forgot_password', forgotPassword);
router.put('/edit_profile', updateProfile);
router.post('/logout', logout);
router.patch('/reset_password', resetPassword);
router.patch('/change_password', changePassword);
router.post('/reset_password_token_verification', resetPasswordTokenVerification);

export default router;