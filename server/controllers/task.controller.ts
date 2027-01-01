import * as taskService from '../services/task.service.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getTasks = catchAsync(async (req, res) => {
  sendSuccess({ res, data: await taskService.listTasks(req.query) });
});

export const createTask = catchAsync(async (req, res) => {
  const task = await taskService.createTask(req.user!, req.body);
  sendSuccess({ res, data: { task }, statusCode: 201 });
});

export const updateTask = catchAsync(async (req, res) => {
  const task = await taskService.updateTask(req.user!, String(req.params.id), req.body);
  sendSuccess({ res, data: { task } });
});

export const deleteTask = catchAsync(async (req, res) => {
  await taskService.deleteTask(req.user!, String(req.params.id));
  sendSuccess({ res });
});
