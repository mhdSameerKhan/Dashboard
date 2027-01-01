import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';

const router = Router();

router.get(
  '/dashboard',
  authenticate,
  requirePermission('dashboard:view'),
  dashboardController.getDashboard
);
router.get(
  '/analytics',
  authenticate,
  requirePermission('analytics:view'),
  dashboardController.getAnalytics
);
router.get(
  '/activity',
  authenticate,
  requirePermission('dashboard:view'),
  dashboardController.getActivity
);

export default router;
