import Joi from 'joi';
import { CUSTOMER_STATUSES } from '../models/Customer.model.js';
import { NOTE_TYPES } from '../models/Note.model.js';
import { ORDER_STATUSES } from '../models/Order.model.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.model.js';

// ─── Customers ────────────────────────────────────────────────────────────────

const customer = {
  firstName: Joi.string().trim().min(1).max(50),
  lastName: Joi.string().trim().min(1).max(50),
  email: Joi.string().email().lowercase().trim(),
  phone: Joi.string().trim().allow('').max(40),
  company: Joi.string().trim().allow('').max(100),
  status: Joi.string().valid(...CUSTOMER_STATUSES),
  tags: Joi.array().items(Joi.string().trim().min(1).max(30)).max(10),
};

export const createCustomerSchema = Joi.object({
  ...customer,
  firstName: customer.firstName.required(),
  lastName: customer.lastName.required(),
  email: customer.email.required(),
});
export const updateCustomerSchema = Joi.object(customer).min(1);

export const createNoteSchema = Joi.object({
  type: Joi.string()
    .valid(...NOTE_TYPES)
    .default('note'),
  text: Joi.string().trim().min(1).max(1000).required(),
});

// ─── Orders ───────────────────────────────────────────────────────────────────

const order = {
  customerId: Joi.string().hex().length(24),
  item: Joi.string().trim().min(1).max(120),
  amount: Joi.number().positive().precision(2).max(1_000_000),
  status: Joi.string().valid(...ORDER_STATUSES),
};

export const createOrderSchema = Joi.object({
  ...order,
  customerId: order.customerId.required(),
  item: order.item.required(),
  amount: order.amount.required(),
});
export const updateOrderSchema = Joi.object(order).min(1);

// ─── Tasks ────────────────────────────────────────────────────────────────────

const task = {
  title: Joi.string().trim().min(1).max(200),
  priority: Joi.string().valid(...TASK_PRIORITIES),
  status: Joi.string().valid(...TASK_STATUSES),
  dueDate: Joi.date().iso().allow(null),
};

export const createTaskSchema = Joi.object({ ...task, title: task.title.required() });
export const updateTaskSchema = Joi.object(task).min(1);
