import * as userService from '../services/user.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getUsers = catchAsync(async (req, res) => {
  sendSuccess({ res, data: await userService.listUsers(req.query) });
});

export const getUser = catchAsync(async (req, res) => {
  sendSuccess({ res, data: { user: await userService.getUserById(String(req.params.id)) } });
});

export const createUser = catchAsync(async (req, res) => {
  sendSuccess({ res, data: { user: await userService.createUser(req.body) }, statusCode: 201 });
});

// Admins cannot lock themselves out: their own role and account stay as they are.
export const updateUser = catchAsync(async (req, res) => {
  if (req.user!.id === req.params.id) {
    if (req.body.role && req.body.role !== req.user!.role) {
      throw ApiError.forbidden('You cannot change your own role');
    }
    if (req.body.isActive === false) {
      throw ApiError.forbidden('You cannot deactivate your own account');
    }
  }
  const user = await userService.updateUser(String(req.params.id), req.body);
  sendSuccess({ res, data: { user } });
});

export const deleteUser = catchAsync(async (req, res) => {
  if (req.user!.id === req.params.id) {
    throw ApiError.forbidden('You cannot delete your own account');
  }
  await userService.deleteUser(String(req.params.id));
  sendSuccess({ res });
});

export const resetUserPassword = catchAsync(async (req, res) => {
  await userService.resetUserPassword(String(req.params.id), req.body.password);
  sendSuccess({ res, message: 'Password changed' });
});
