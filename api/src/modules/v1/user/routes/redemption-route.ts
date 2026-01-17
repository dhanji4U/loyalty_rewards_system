import { addRedemption, addRedemptionRequest, changeRedemptionRequestStatus, deleteRedemption, deleteRedemptionRequest, editRedemptionRequest, getRedemptionRequestDetails, getRedemptionRequests, getRedemptions } from "@user-controllers/redemption-controller.js";
import { Router } from "express";

const router = Router();

// route
router.post('/redemption_request_list', getRedemptionRequests);
router.post('/add_redemption_request', addRedemptionRequest);
router.post('/get_redemption_request_details', getRedemptionRequestDetails);
router.put('/edit_redemption_request', editRedemptionRequest);
router.post('/delete_redemption_request', deleteRedemptionRequest);
router.post('/change_redemption_request_status', changeRedemptionRequestStatus);

router.post('/redemption_list', getRedemptions);
router.post('/add_redemption', addRedemption);
router.post('/delete_redemption', deleteRedemption);

export default router;