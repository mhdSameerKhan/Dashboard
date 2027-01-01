import crypto from 'crypto';
import mongoose from 'mongoose';
import { createSampleData } from '../shared/sample-data.js';
import { env } from './config/env.js';
import { Activity } from './models/Activity.model.js';
import { Customer } from './models/Customer.model.js';
import { Note } from './models/Note.model.js';
import { Counter, Order } from './models/Order.model.js';
import { Task } from './models/Task.model.js';
import { User } from './models/User.model.js';

// Fills an empty database with the sample data:  npm run seed
// It only ever writes to an empty database, so it cannot touch real records.

const withId = <T extends { id: string }>({ id, ...rest }: T) => ({ _id: id, ...rest });

async function seed(): Promise<void> {
  if (env.isProd) throw new Error('The sample data is not meant for production.');

  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  if ((await User.countDocuments()) > 0 || (await Customer.countDocuments()) > 0) {
    throw new Error('This database is not empty, so nothing was changed.');
  }

  const data = createSampleData();
  const password = process.env.SEED_PASSWORD || crypto.randomBytes(9).toString('base64url');

  // `create` runs the hook that hashes the passwords, `insertMany` is faster for everything else.
  await User.create(data.users.map((user) => ({ ...withId(user), password })));
  await Customer.insertMany(data.customers.map(withId));
  await Order.insertMany(data.orders.map(withId));
  await Note.insertMany(data.notes.map(withId));
  await Task.insertMany(data.tasks.map(withId));
  await Activity.insertMany(data.activity.map(withId));
  await Counter.create({ _id: 'order', value: data.orders.length });

  console.warn(`Added ${data.customers.length} customers and ${data.orders.length} orders.`);
  console.warn(`All sample accounts use the password ${password}`);
  for (const user of data.users) console.warn(`  ${user.role.padEnd(8)} ${user.email}`);
}

seed()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
