import { addSubAdmin, blockUnblockSubAdmin, deleteSubAdmin, editSubAdmin, getSubAdminDetails, getSubAdminModules, getSubAdmins } from "@user-controllers/subadmin-controller.js";
import { Router } from "express";

const router = Router();

// users route
router.post('/subadmin_list', getSubAdmins);
router.post('/add_subadmin', addSubAdmin);
router.post('/get_subadmin_details', getSubAdminDetails);
router.put('/edit_subadmin', editSubAdmin);
router.post('/delete_subadmin', deleteSubAdmin);
router.post('/block_unblock_subadmin', blockUnblockSubAdmin);
router.get('/subadmin_module', getSubAdminModules);

export default router;