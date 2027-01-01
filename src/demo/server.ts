import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { hasPermission, type Permission } from '@/config/permissions';
import type {
  Customer,
  CustomerInput,
  NoteInput,
  OrderInput,
  Page,
  ProfileInput,
  TaskInput,
  User,
  UserInput,
} from '@/types';
import { fullName } from '@/lib/utils';
import { byDueDate, byNewest, getAnalytics, getDashboard } from './reports';
import { save, session, store } from './store';

// Stands in for the server in server/ and answers the same requests with the same rules, but from
// sample data inside the browser. Nothing is sent anywhere. Accounts have no passwords here.

interface Request {
  user: User;
  id: string;
  query: Record<string, string | undefined>;
  body: unknown;
}

class Refusal extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const newId = () =>
  [...crypto.getRandomValues(new Uint8Array(12))]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');

const stamp = () => ({ id: newId(), createdAt: new Date().toISOString() });

function find<T extends { id: string }>(items: T[], id: string, name: string): T {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Refusal(404, `${name} not found`);
  return item;
}

const remove = <T extends { id: string }>(items: T[], id: string) =>
  items.filter((item) => item.id !== id);

function paginate<T>(items: T[], query: Request['query']): Page<T> {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const limit = Math.min(100, Math.max(1, Math.floor(Number(query.limit)) || 10));
  return {
    data: items.slice((page - 1) * limit, page * limit),
    total: items.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(items.length / limit)),
  };
}

/** True when one of the texts contains what was searched for. */
function matches(search: string | undefined, ...texts: string[]): boolean {
  const text = search?.trim().toLowerCase();
  return !text || texts.some((value) => value.toLowerCase().includes(text));
}

function assertEmailIsFree(list: { id: string; email: string }[], email: string, exceptId = '') {
  if (list.some((entry) => entry.email === email && entry.id !== exceptId)) {
    throw new Refusal(409, 'This email is already in use', {
      email: ['This email is already in use'],
    });
  }
}

const clean = <T extends { email?: string }>(input: T): T =>
  input.email ? { ...input, email: input.email.trim().toLowerCase() } : input;

function log(user: User, message: string, target: string) {
  store.activity = [{ ...stamp(), actor: fullName(user), message, target }, ...store.activity];
}

function customerOf(id: string) {
  const customer = store.customers.find((entry) => entry.id === id);
  if (!customer) {
    throw new Refusal(400, 'This customer does not exist', {
      customerId: ['This customer does not exist'],
    });
  }
  return { id, name: fullName(customer) };
}

const nextOrderNumber = () =>
  `ORD-${Math.max(1000, ...store.orders.map((order) => Number(order.number.slice(4)))) + 1}`;

// ─── Routes ───────────────────────────────────────────────────────────────────
// The method, the address, the permission it needs (null: every signed-in account) and the answer.

type Route = [
  method: string,
  path: string,
  permission: Permission | null,
  handle: (request: Request) => unknown,
];

const routes: Route[] = [
  // Reports
  ['get', '/dashboard', 'dashboard:view', () => getDashboard()],
  [
    'get',
    '/analytics',
    'analytics:view',
    ({ query }) => getAnalytics(query.months === '6' ? 6 : 12),
  ],
  [
    'get',
    '/activity',
    'dashboard:view',
    () => ({ activity: byNewest(store.activity).slice(0, 8) }),
  ],

  // Customers
  [
    'get',
    '/customers',
    'customers:view',
    ({ query }) =>
      paginate(
        byNewest(store.customers).filter(
          (customer) =>
            (!query.status || customer.status === query.status) &&
            matches(
              query.search,
              customer.firstName,
              customer.lastName,
              customer.company,
              customer.email
            )
        ),
        query
      ),
  ],
  [
    'get',
    '/customers/:id',
    'customers:view',
    ({ id }) => ({
      customer: find(store.customers, id, 'Customer'),
      notes: byNewest(store.notes.filter((note) => note.customerId === id)).slice(0, 50),
      orders: byNewest(store.orders.filter((order) => order.customer.id === id)).slice(0, 50),
    }),
  ],
  [
    'post',
    '/customers',
    'customers:create',
    ({ user, body }) => {
      const input = clean(body as CustomerInput);
      assertEmailIsFree(store.customers, input.email);
      const customer: Customer = { ...input, ...stamp() };
      store.customers = [customer, ...store.customers];
      log(user, 'added the customer', fullName(customer));
      return { customer };
    },
  ],
  [
    'patch',
    '/customers/:id',
    'customers:edit',
    ({ user, id, body }) => {
      const input = clean(body as Partial<CustomerInput>);
      const customer = find(store.customers, id, 'Customer');
      if (input.email) assertEmailIsFree(store.customers, input.email, id);
      Object.assign(customer, input);
      for (const order of store.orders) {
        if (order.customer.id === id) order.customer.name = fullName(customer);
      }
      log(user, 'updated the customer', fullName(customer));
      return { customer };
    },
  ],
  [
    'delete',
    '/customers/:id',
    'customers:delete',
    ({ user, id }) => {
      const customer = find(store.customers, id, 'Customer');
      store.customers = remove(store.customers, id);
      store.notes = store.notes.filter((note) => note.customerId !== id);
      log(user, 'deleted the customer', fullName(customer));
    },
  ],
  [
    'post',
    '/customers/:id/notes',
    'customers:edit',
    ({ user, id, body }) => {
      find(store.customers, id, 'Customer');
      const note = { ...(body as NoteInput), ...stamp(), customerId: id, author: fullName(user) };
      store.notes = [note, ...store.notes];
      return { note };
    },
  ],

  // Orders
  [
    'get',
    '/orders',
    'orders:view',
    ({ query }) =>
      paginate(
        byNewest(store.orders).filter(
          (order) =>
            (!query.status || order.status === query.status) &&
            matches(query.search, order.number, order.customer.name, order.item)
        ),
        query
      ),
  ],
  [
    'post',
    '/orders',
    'orders:create',
    ({ user, body }) => {
      const { customerId, ...input } = body as OrderInput;
      const customer = customerOf(customerId);
      const order = { ...input, ...stamp(), customer, number: nextOrderNumber() };
      store.orders = [order, ...store.orders];
      log(user, 'added the order', `${order.number} for ${customer.name}`);
      return { order };
    },
  ],
  [
    'patch',
    '/orders/:id',
    'orders:edit',
    ({ user, id, body }) => {
      const { customerId, ...input } = body as Partial<OrderInput>;
      const order = find(store.orders, id, 'Order');
      if (customerId && customerId !== order.customer.id) order.customer = customerOf(customerId);
      Object.assign(order, input);
      log(user, 'updated the order', `${order.number} for ${order.customer.name}`);
      return { order };
    },
  ],
  [
    'delete',
    '/orders/:id',
    'orders:delete',
    ({ user, id }) => {
      const order = find(store.orders, id, 'Order');
      store.orders = remove(store.orders, id);
      log(user, 'deleted the order', `${order.number} for ${order.customer.name}`);
    },
  ],

  // Tasks
  [
    'get',
    '/tasks',
    'tasks:view',
    ({ query }) =>
      paginate(
        byDueDate(store.tasks).filter(
          (task) =>
            (!query.status ||
              (query.status === 'open'
                ? task.status !== 'completed'
                : task.status === query.status)) &&
            (!query.priority || task.priority === query.priority) &&
            matches(query.search, task.title)
        ),
        query
      ),
  ],
  [
    'post',
    '/tasks',
    'tasks:create',
    ({ user, body }) => {
      const assignee = { id: user.id, name: fullName(user) };
      const task = { ...(body as TaskInput), ...stamp(), assignee };
      store.tasks = [task, ...store.tasks];
      log(user, 'added the task', task.title);
      return { task };
    },
  ],
  [
    'patch',
    '/tasks/:id',
    'tasks:edit',
    ({ user, id, body }) => {
      const task = find(store.tasks, id, 'Task');
      const wasDone = task.status === 'completed';
      Object.assign(task, body as Partial<TaskInput>);
      const isNowDone = !wasDone && task.status === 'completed';
      log(user, isNowDone ? 'completed the task' : 'updated the task', task.title);
      return { task };
    },
  ],
  [
    'delete',
    '/tasks/:id',
    'tasks:delete',
    ({ user, id }) => {
      const task = find(store.tasks, id, 'Task');
      store.tasks = remove(store.tasks, id);
      log(user, 'deleted the task', task.title);
    },
  ],

  // Users
  [
    'get',
    '/users',
    'users:view',
    ({ query }) =>
      paginate(
        byNewest(store.users).filter(
          (user) =>
            (!query.role || user.role === query.role) &&
            (!query.status || user.isActive === (query.status === 'active')) &&
            matches(query.search, user.firstName, user.lastName, user.email)
        ),
        query
      ),
  ],
  [
    'post',
    '/users',
    'users:create',
    ({ body }) => {
      const { firstName, lastName, email, role } = clean(body as UserInput);
      assertEmailIsFree(store.users, email);
      const user: User = { firstName, lastName, email, role, isActive: true, ...stamp() };
      store.users = [user, ...store.users];
      return { user };
    },
  ],
  [
    'patch',
    '/users/:id',
    'users:edit',
    ({ user: me, id, body }) => {
      const input = clean(body as Partial<User>);
      const user = find(store.users, id, 'User');
      if (me.id === id && input.role && input.role !== me.role) {
        throw new Refusal(403, 'You cannot change your own role');
      }
      if (me.id === id && input.isActive === false) {
        throw new Refusal(403, 'You cannot deactivate your own account');
      }
      if (input.email) assertEmailIsFree(store.users, input.email, id);
      Object.assign(user, input);
      return { user };
    },
  ],
  [
    'delete',
    '/users/:id',
    'users:delete',
    ({ user: me, id }) => {
      if (me.id === id) throw new Refusal(403, 'You cannot delete your own account');
      find(store.users, id, 'User');
      store.users = remove(store.users, id);
    },
  ],

  // Own account
  ['get', '/auth/me', null, ({ user }) => ({ user })],
  [
    'patch',
    '/auth/me',
    null,
    ({ user, body }) => {
      const input = clean(body as ProfileInput);
      assertEmailIsFree(store.users, input.email, user.id);
      Object.assign(user, input);
      return { user };
    },
  ],
];

// ─── Answering ────────────────────────────────────────────────────────────────

/** Signs in with the email address alone, because the sample accounts have no passwords. */
function login(email: string) {
  const user = store.users.find((entry) => entry.email === email);
  if (!user) throw new Refusal(401, 'This account does not exist');
  if (!user.isActive) throw new Refusal(403, 'This account has been deactivated');
  session.userId = user.id;
  return { user, accessToken: user.id };
}

function handle(config: InternalAxiosRequestConfig): unknown {
  const method = config.method ?? 'get';
  const path = config.url ?? '/';
  const body: unknown = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;

  if (path === '/auth/login') return login((body as { email: string }).email);
  if (path === '/auth/logout') {
    session.userId = null;
    return undefined;
  }

  const user = store.users.find((entry) => entry.id === session.userId && entry.isActive);
  if (!user) throw new Refusal(401, 'Please sign in');
  if (path === '/auth/refresh-token') return { accessToken: user.id };

  for (const [routeMethod, pattern, permission, respond] of routes) {
    const match = new RegExp(`^${pattern.replace(':id', '([0-9a-f]+)')}$`).exec(path);
    if (routeMethod !== method || !match) continue;
    if (permission && !hasPermission(user.role, permission)) {
      throw new Refusal(403, 'You do not have permission to do this');
    }

    const query = Object.fromEntries(
      Object.entries((config.params ?? {}) as Record<string, unknown>).map(([name, value]) => [
        name,
        value === undefined ? undefined : String(value),
      ])
    );
    const data = respond({ user, id: match[1] ?? '', query, body });
    if (method !== 'get') save();
    return data;
  }

  throw new Refusal(404, 'This is not part of the demo');
}

/** Takes the place of the network for axios. */
export async function answer(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  // A short wait, so loading states look the way they do with a real server.
  await new Promise((resolve) => setTimeout(resolve, 180));

  const respond = (status: number, data: object): AxiosResponse => ({
    // A copy, so a page never holds on to the store itself.
    data: structuredClone(data),
    status,
    statusText: '',
    headers: {},
    config,
  });

  try {
    return respond(200, { success: true, message: 'Success', data: handle(config) });
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    const { status, message, errors } = error;
    throw new AxiosError(
      message,
      AxiosError.ERR_BAD_REQUEST,
      config,
      undefined,
      respond(status, { success: false, message, errors })
    );
  }
}
