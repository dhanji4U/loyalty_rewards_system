import { addCustomer, blockUnblockCustomer, deleteCustomer, editCustomer, generatePresignedUrl, getCustomerDetails, getCustomers } from "@user-controllers/customer-controller.js";
import { Router } from "express";

const router = Router();

// users route
router.post('/customer_list', getCustomers);
router.post('/add_customer', addCustomer);
router.post('/get_customer_details', getCustomerDetails);
router.put('/edit_customer', editCustomer);
router.post('/delete_customer', deleteCustomer);
router.post('/block_unblock_customer', blockUnblockCustomer);
router.post("/generate_presigned_url", generatePresignedUrl);


export default router;