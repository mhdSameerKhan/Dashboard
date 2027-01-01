import * as orderService from '../services/order.service.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getOrders = catchAsync(async (req, res) => {
  sendSuccess({ res, data: await orderService.listOrders(req.query) });
});

export const createOrder = catchAsync(async (req, res) => {
  const order = await orderService.createOrder(req.user!, req.body);
  sendSuccess({ res, data: { order }, statusCode: 201 });
});

export const updateOrder = catchAsync(async (req, res) => {
  const order = await orderService.updateOrder(req.user!, String(req.params.id), req.body);
  sendSuccess({ res, data: { order } });
});

export const deleteOrder = catchAsync(async (req, res) => {
  await orderService.deleteOrder(req.user!, String(req.params.id));
  sendSuccess({ res });
});
