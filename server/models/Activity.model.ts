import mongoose, { Schema } from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

/** What people on the team did, newest first. Shown in the notifications menu. */
export interface IActivity {
  actor: string;
  /** For example "added the customer". */
  message: string;
  /** For example "Elena Costa". */
  target: string;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    actor: { type: String, required: true },
    message: { type: String, required: true },
    target: { type: String, required: true },
  },
  { timestamps: true }
);

activitySchema.index({ createdAt: -1 });
activitySchema.set('toJSON', jsonOptions);

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);
