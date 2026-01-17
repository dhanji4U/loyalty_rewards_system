import { editSettings, getCounts, getSettings } from "@user-controllers/dashboard-controller.js";
import { Router } from "express";

const router = Router();

// users route
router.post('/counts', getCounts);
router.get('/get_settings', getSettings);
router.put('/update_settings', editSettings);

export default router;