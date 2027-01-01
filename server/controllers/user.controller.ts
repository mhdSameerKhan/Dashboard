import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync.js';
import * as userService from '../services/user.service.js';
import { ApiError } from '../utils/ApiError.js';

export const getUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.getUsers({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    search: req.query.search as string,
    role: req.query.role as string,
    isActive: req.query.isActive as string,
  });

  res.status(200).json({
    status: 'success',
    data: result,
  });
});

export const getUser = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.getUserById(req.params.id);

  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

export const createUser = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.createUser(req.body);

  res.status(201).json({
    status: 'success',
    data: { user },
  });
});

export const updateUser = catchAsync(async (req: Request, res: Response) => {
  // Prevent user from changing their own role/status to avoid lockouts
  // unless we have specific logic. The frontend UI only lets admins edit users,
  // but we can add safety logic later if needed.
  if (req.user?.id === req.params.id && req.body.role && req.body.role !== req.user.role) {
    throw ApiError.forbidden('You cannot change your own role');
  }
  
  if (req.user?.id === req.params.id && req.body.isActive === false) {
    throw ApiError.forbidden('You cannot deactivate your own account');
  }

  const user = await userService.updateUser(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

export const deleteUser = catchAsync(async (req: Request, res: Response) => {
  if (req.user?.id === req.params.id) {
    throw ApiError.forbidden('You cannot delete your own account');
  }

  await userService.deleteUser(req.params.id);

  res.status(204).send();
});

export const resetUserPassword = catchAsync(async (req: Request, res: Response) => {
  await userService.resetUserPassword(req.params.id, req.body.password);

  res.status(200).json({
    status: 'success',
    message: 'Password reset successfully',
  });
});
