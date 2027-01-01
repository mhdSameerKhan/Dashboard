import { Customer, type ICustomer } from '../models/Customer.model.js';
import { Note, type NoteType } from '../models/Note.model.js';
import { Order } from '../models/Order.model.js';
import type { IUser } from '../types/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asText, contains, paginate } from '../utils/paginate.js';
import { fullName, logActivity } from './activity.service.js';

export async function findCustomer(id: string) {
  const customer = await Customer.findById(id);
  if (!customer) throw ApiError.notFound('Customer not found');
  return customer;
}

export function listCustomers(query: Record<string, unknown>) {
  const search = asText(query.search);
  const status = asText(query.status);
  const like = search && contains(search);

  return paginate(
    Customer,
    {
      ...(status && { status: status as ICustomer['status'] }),
      ...(like && {
        $or: [{ firstName: like }, { lastName: like }, { company: like }, { email: like }],
      }),
    },
    query
  );
}

/** A customer with their timeline and their orders. */
export async function getProfile(id: string) {
  const customer = await findCustomer(id);
  const [notes, orders] = await Promise.all([
    Note.find({ customerId: customer._id }).sort({ createdAt: -1 }).limit(50),
    Order.find({ 'customer.id': customer.id }).sort({ createdAt: -1 }).limit(50),
  ]);
  return { customer, notes, orders };
}

export async function createCustomer(user: IUser, data: Partial<ICustomer>) {
  const customer = await Customer.create(data);
  await logActivity(user, 'added the customer', fullName(customer));
  return customer;
}

export async function updateCustomer(user: IUser, id: string, data: Partial<ICustomer>) {
  const customer = await findCustomer(id);
  customer.set(data);
  await customer.save();
  // Orders carry the customer's name, so they follow a rename.
  await Order.updateMany(
    { 'customer.id': customer.id },
    { $set: { 'customer.name': fullName(customer) } }
  );
  await logActivity(user, 'updated the customer', fullName(customer));
  return customer;
}

export async function deleteCustomer(user: IUser, id: string) {
  const customer = await findCustomer(id);
  // Orders stay: they are part of the revenue that was already counted.
  await Promise.all([customer.deleteOne(), Note.deleteMany({ customerId: customer._id })]);
  await logActivity(user, 'deleted the customer', fullName(customer));
}

export async function addNote(user: IUser, id: string, data: { type: NoteType; text: string }) {
  const customer = await findCustomer(id);
  return Note.create({ ...data, customerId: customer._id, author: fullName(user) });
}
