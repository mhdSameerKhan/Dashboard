import * as customerService from '../services/customer.service.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getCustomers = catchAsync(async (req, res) => {
  sendSuccess({ res, data: await customerService.listCustomers(req.query) });
});

export const createCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.createCustomer(req.user!, req.body);
  sendSuccess({ res, data: { customer }, statusCode: 201 });
});

export const updateCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.updateCustomer(req.user!, String(req.params.id), req.body);
  sendSuccess({ res, data: { customer } });
});

export const deleteCustomer = catchAsync(async (req, res) => {
  await customerService.deleteCustomer(req.user!, String(req.params.id));
  sendSuccess({ res });
});

export const getCustomer = catchAsync(async (req, res) => {
  sendSuccess({ res, data: await customerService.getProfile(String(req.params.id)) });
});

export const addNote = catchAsync(async (req, res) => {
  const note = await customerService.addNote(req.user!, String(req.params.id), req.body);
  sendSuccess({ res, data: { note }, statusCode: 201 });
});
