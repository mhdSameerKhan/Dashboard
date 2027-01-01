import mongoose, { Schema } from 'mongoose';

// ─── Activity Types ───────────────────────────────────────────────────────────

export type ActivityType =
  | 'user_created'
  | 'user_updated'
  | 'contact_created'
  | 'contact_updated'
  | 'deal_created'
  | 'deal_updated'
  | 'deal_closed'
  | 'task_created'
  | 'task_completed';

export interface IActivity {
  _id: mongoose.Types.ObjectId;
  id: string;
  type: ActivityType;
  actor: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
  message: string;   // e.g. "added a new contact"
  target: string;    // e.g. "John Doe"
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    type: {
      type: String,
      required: true,
      enum: [
        'user_created', 'user_updated',
        'contact_created', 'contact_updated',
        'deal_created', 'deal_updated', 'deal_closed',
        'task_created', 'task_completed',
      ],
    },
    actor: {
      id: { type: String, required: true },
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      avatarUrl: { type: String },
    },
    message: { type: String, required: true },
    target: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

// Index for fast recent-activity queries
activitySchema.index({ createdAt: -1 });

activitySchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);
