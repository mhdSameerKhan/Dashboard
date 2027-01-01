import mongoose, { Schema } from 'mongoose';

// ─── Task Priority / Status ───────────────────────────────────────────────────

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface ITask {
  _id: mongoose.Types.ObjectId;
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: Date;
  assignedTo?: string; // User ID
  createdBy: string;   // User ID
  relatedTo?: {
    type: 'contact' | 'deal' | 'company';
    id: string;
    name: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: { type: String, trim: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    dueDate: { type: Date },
    assignedTo: { type: String },
    createdBy: { type: String, required: true },
    relatedTo: {
      type: { type: String, enum: ['contact', 'deal', 'company'] },
      id: { type: String },
      name: { type: String },
    },
  },
  { timestamps: true }
);

// Indexes for dashboard queries
taskSchema.index({ status: 1, dueDate: 1 });
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ createdBy: 1, status: 1 });
taskSchema.index({ createdAt: -1 });

taskSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Task = mongoose.model<ITask>('Task', taskSchema);
