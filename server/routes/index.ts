import { Router } from 'express';
import type { Request, Response } from 'express';
import authRoutes from './auth.routes.js';
import { userRoutes } from './user.routes.js';
import { dashboardRoutes } from './dashboard.routes.js';

const router = Router();

// ─── Health Check ─────────────────────────────────────────────────────────────

router.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
});

// ─── Route Modules ────────────────────────────────────────────────────────────

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/dashboard', dashboardRoutes);

// Future modules will be added here:
// router.use('/contacts', contactRoutes);
// router.use('/companies', companyRoutes);
// router.use('/deals', dealRoutes);
// router.use('/tasks', taskRoutes);

export default router;
