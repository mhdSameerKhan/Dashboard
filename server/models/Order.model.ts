import mongoose, { Schema } from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

export const ORDER_STATUSES = ['paid', 'pending', 'refunded'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface IOrder {
  number: string;
  customer: { id: string; name: string };
  item: string;
  amount: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    number: { type: String, required: true, unique: true },
    customer: {
      id: { type: String, required: true },
      name: { type: String, required: true },
    },
    item: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: 0.01 },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending' },
  },
  { timestamps: true }
);

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'customer.id': 1, createdAt: -1 });
orderSchema.set('toJSON', jsonOptions);

export const Order = mongoose.model<IOrder>('Order', orderSchema);

/** Hands out order numbers. The increment is atomic, so two orders never get the same one. */
const counterSchema = new Schema<{ _id: string; value: number }>({
  _id: { type: String, required: true },
  value: { type: Number, required: true },
});
export const Counter = mongoose.model('Counter', counterSchema);

export async function nextOrderNumber(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'order' },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return `ORD-${1000 + (counter?.value ?? 1)}`;
}
