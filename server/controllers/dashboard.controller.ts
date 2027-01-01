import { getActivity as findActivity } from '../services/activity.service.js';
import * as dashboardService from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getDashboard = catchAsync(async (_req, res) => {
  sendSuccess({ res, data: await dashboardService.getDashboard() });
});

export const getAnalytics = catchAsync(async (req, res) => {
  const months = req.query.months === '6' ? 6 : 12;
  sendSuccess({ res, data: await dashboardService.getAnalytics(months) });
});

export const getActivity = catchAsync(async (_req, res) => {
  sendSuccess({ res, data: { activity: await findActivity() } });
});
