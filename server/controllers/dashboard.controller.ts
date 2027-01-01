import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync.js';
import * as dashboardService from '../services/dashboard.service.js';

export const getDashboardData = catchAsync(async (req: Request, res: Response) => {
  // Ensure we have a user ID from the auth middleware
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ status: 'error', message: 'Unauthorized' });
  }

  const data = await dashboardService.getDashboardData(userId);

  res.status(200).json({
    status: 'success',
    data,
  });
});
