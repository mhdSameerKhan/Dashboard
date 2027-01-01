import { nextOrderNumber, Order, type IOrder } from '../models/Order.model.js';
import { Customer } from '../models/Customer.model.js';
import type { IUser } from '../types/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asText, contains, paginate } from '../utils/paginate.js';
import { fullName, logActivity } from './activity.service.js';

export type OrderInput = Partial<Pick<IOrder, 'item' | 'amount' | 'status'>> & {
  customerId?: string;
};

/** Turns the chosen customer's id into the id and name that an order stores. */
async function customerOf(id?: string) {
  const customer = await Customer.findById(id);
  if (!customer) {
    throw ApiError.badRequest('This customer does not exist', {
      customerId: ['This customer does not exist'],
    });
  }
  return { id: String(customer.id), name: fullName(customer) };
}

async function findOrder(id: string) {
  const order = await Order.findById(id);
  if (!order) throw ApiError.notFound('Order not found');
  return order;
}

const describe = (order: IOrder) => `${order.number} for ${order.customer.name}`;

export function listOrders(query: Record<string, unknown>) {
  const search = asText(query.search);
  const status = asText(query.status);
  const like = search && contains(search);

  return paginate(
    Order,
    {
      ...(status && { status: status as IOrder['status'] }),
      ...(like && { $or: [{ number: like }, { 'customer.name': like }, { item: like }] }),
    },
    query
  );
}

export async function createOrder(user: IUser, { customerId, ...data }: OrderInput) {
  const customer = await customerOf(customerId);
  const order = await Order.create({ ...data, customer, number: await nextOrderNumber() });
  await logActivity(user, 'added the order', describe(order));
  return order;
}

export async function updateOrder(user: IUser, id: string, { customerId, ...data }: OrderInput) {
  const order = await findOrder(id);
  order.set(data);
  // An order keeps its customer even after that customer was deleted.
  if (customerId && customerId !== order.customer.id) order.customer = await customerOf(customerId);
  await order.save();
  await logActivity(user, 'updated the order', describe(order));
  return order;
}

export async function deleteOrder(user: IUser, id: string) {
  const order = await findOrder(id);
  await order.deleteOne();
  await logActivity(user, 'deleted the order', describe(order));
}
