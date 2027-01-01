import { Task, type ITask } from '../models/Task.model.js';
import type { IUser } from '../types/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asText, contains, paginate } from '../utils/paginate.js';
import { fullName, logActivity } from './activity.service.js';

async function findTask(id: string) {
  const task = await Task.findById(id);
  if (!task) throw ApiError.notFound('Task not found');
  return task;
}

/** `status=open` means everything that is not completed yet. */
export function listTasks(query: Record<string, unknown>) {
  const search = asText(query.search);
  const status = asText(query.status);
  const priority = asText(query.priority);

  return paginate(
    Task,
    {
      ...(status && {
        status: status === 'open' ? { $ne: 'completed' } : (status as ITask['status']),
      }),
      ...(priority && { priority: priority as ITask['priority'] }),
      ...(search && { title: contains(search) }),
    },
    query,
    { dueDate: 1, _id: 1 }
  );
}

export async function createTask(user: IUser, data: Partial<ITask>) {
  const task = await Task.create({
    ...data,
    assignee: { id: String(user.id), name: fullName(user) },
  });
  await logActivity(user, 'added the task', task.title);
  return task;
}

export async function updateTask(user: IUser, id: string, data: Partial<ITask>) {
  const task = await findTask(id);
  const wasDone = task.status === 'completed';
  task.set(data);
  await task.save();
  const isNowDone = !wasDone && task.status === 'completed';
  await logActivity(user, isNowDone ? 'completed the task' : 'updated the task', task.title);
  return task;
}

export async function deleteTask(user: IUser, id: string) {
  const task = await findTask(id);
  await task.deleteOne();
  await logActivity(user, 'deleted the task', task.title);
}
