import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';

const router = Router();

// Apply authentication to all dashboard routes
router.use(authenticate);

// Get dashboard data
router.get('/', requirePermission('dashboard:view'), dashboardController.getDashboardData);

export { router as dashboardRoutes };
