import mongoose, { Schema } from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

export const CUSTOMER_STATUSES = ['active', 'lead', 'inactive', 'churned'] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export interface ICustomer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    status: { type: String, enum: CUSTOMER_STATUSES, default: 'lead' },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

customerSchema.index({ status: 1, createdAt: -1 });
customerSchema.set('toJSON', jsonOptions);

export const Customer = mongoose.model<ICustomer>('Customer', customerSchema);
