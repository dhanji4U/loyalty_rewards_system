import { Router } from 'express';
import userRoutes from './user/routes/auth-route.js';
import customerRoutes from './user/routes/customer-route.js';
import subAdminRoutes from './user/routes/subadmin-route.js';
import transactionRoutes from './user/routes/transaction-route.js';
import redemptionRoutes from './user/routes/redemption-route.js';
import dashboardRoutes from './user/routes/dashboard-route.js';

import { extractHeaderLanguage, validateHeaderApiKey, validateHeaderToken } from '@middleware/header-middleware.js';

const router = Router();

router.use('/', extractHeaderLanguage);
router.use('/', validateHeaderApiKey);
router.use('/', validateHeaderToken);

router.use('/user/auth', userRoutes);
router.use('/user/customer', customerRoutes);
router.use('/user/subadmin', subAdminRoutes);
router.use('/user/transaction', transactionRoutes);
router.use('/user/redemption', redemptionRoutes);
router.use('/user/dashboard', dashboardRoutes);

export default router;