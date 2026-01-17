import { addTransaction, deleteTransaction, editTransaction, getTransactionDetails, getTransactions } from "@user-controllers/transaction-controller.js";
import { Router } from "express";

const router = Router();

// users route
router.post('/transaction_list', getTransactions);
router.post('/add_transaction', addTransaction);
router.post('/get_transaction_details', getTransactionDetails);
router.put('/edit_transaction', editTransaction);
router.post('/delete_transaction', deleteTransaction);

export default router;