import mongoose, { Schema } from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

export const NOTE_TYPES = ['note', 'call', 'email', 'meeting'] as const;
export type NoteType = (typeof NOTE_TYPES)[number];

/** One line in a customer's timeline. */
export interface INote {
  customerId: mongoose.Types.ObjectId;
  type: NoteType;
  text: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    type: { type: String, enum: NOTE_TYPES, default: 'note' },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    author: { type: String, required: true },
  },
  { timestamps: true }
);

noteSchema.index({ customerId: 1, createdAt: -1 });
noteSchema.set('toJSON', jsonOptions);

export const Note = mongoose.model<INote>('Note', noteSchema);
