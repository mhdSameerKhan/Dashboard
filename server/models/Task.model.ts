import mongoose, { Schema } from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const;
export const TASK_STATUSES = ['pending', 'in_progress', 'completed'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface ITask {
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: Date | null;
  assignee: { id: string; name: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    priority: { type: String, enum: TASK_PRIORITIES, default: 'medium' },
    status: { type: String, enum: TASK_STATUSES, default: 'pending' },
    dueDate: { type: Date, default: null },
    assignee: {
      type: new Schema({ id: String, name: String }, { _id: false, id: false }),
      default: null,
    },
  },
  { timestamps: true }
);

taskSchema.index({ status: 1, dueDate: 1 });
taskSchema.set('toJSON', jsonOptions);

export const Task = mongoose.model<ITask>('Task', taskSchema);
