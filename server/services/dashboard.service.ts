import { Customer, CUSTOMER_STATUSES } from '../models/Customer.model.js';
import { Order } from '../models/Order.model.js';
import { Task } from '../models/Task.model.js';
import { change, lastFullMonths, startOfMonth } from '../../shared/months.js';

const DAY = 24 * 60 * 60 * 1000;
const OPEN_TASKS = { status: { $ne: 'completed' as const } };

interface Range {
  from: Date;
  to: Date;
}

const within = ({ from, to }: Range) => ({ createdAt: { $gte: from, $lt: to } });
const byMonth = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };

/** Only paid orders count as revenue. */
async function paidOrders(range: Range) {
  const [total] = await Order.aggregate<{ revenue: number; orders: number }>([
    { $match: { status: 'paid', ...within(range) } },
    { $group: { _id: null, revenue: { $sum: '$amount' }, orders: { $sum: 1 } } },
  ]);
  return { revenue: total?.revenue ?? 0, orders: total?.orders ?? 0 };
}

const newCustomers = (range: Range) => Customer.countDocuments(within(range));

async function paidOrdersByMonth(range: Range) {
  const rows = await Order.aggregate<{ _id: string; revenue: number; orders: number }>([
    { $match: { status: 'paid', ...within(range) } },
    { $group: { _id: byMonth, revenue: { $sum: '$amount' }, orders: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [row._id, row]));
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

/** The numbers compare the last 30 days with the 30 days before them. */
export async function getDashboard(now = new Date()) {
  const current = { from: new Date(now.getTime() - 30 * DAY), to: now };
  const previous = { from: new Date(now.getTime() - 60 * DAY), to: current.from };
  const months = lastFullMonths(12, now);

  const [
    paid,
    paidBefore,
    customers,
    customersBefore,
    openTasks,
    overdue,
    monthly,
    statuses,
    recentOrders,
    upcomingTasks,
  ] = await Promise.all([
    paidOrders(current),
    paidOrders(previous),
    newCustomers(current),
    newCustomers(previous),
    Task.countDocuments(OPEN_TASKS),
    Task.countDocuments({ ...OPEN_TASKS, dueDate: { $lt: now } }),
    paidOrdersByMonth({ from: startOfMonth(now, -12), to: startOfMonth(now) }),
    Customer.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(6),
    Task.find({ ...OPEN_TASKS, dueDate: { $ne: null } })
      .sort({ dueDate: 1, _id: 1 })
      .limit(5),
  ]);

  return {
    stats: {
      revenue: { value: paid.revenue, change: change(paid.revenue, paidBefore.revenue) },
      orders: { value: paid.orders, change: change(paid.orders, paidBefore.orders) },
      newCustomers: { value: customers, change: change(customers, customersBefore) },
      openTasks: { value: openTasks, overdue },
    },
    revenueByMonth: months.map((month) => ({ month, revenue: monthly.get(month)?.revenue ?? 0 })),
    customersByStatus: CUSTOMER_STATUSES.flatMap((status) => {
      const row = statuses.find(({ _id }) => _id === status);
      return row ? [{ status, count: row.count }] : [];
    }),
    recentOrders,
    upcomingTasks,
  };
}

// ─── Analytics ────────────────────────────────────────────────────────────────

/** Full months only, compared with the same number of months before them. */
export async function getAnalytics(count: number, now = new Date()) {
  const current = { from: startOfMonth(now, -count), to: startOfMonth(now) };
  const previous = { from: startOfMonth(now, -2 * count), to: current.from };

  const [
    monthly,
    customersMonthly,
    paid,
    paidBefore,
    customers,
    customersBefore,
    items,
    topCustomers,
  ] = await Promise.all([
    paidOrdersByMonth(current),
    Customer.aggregate<{ _id: string; count: number }>([
      { $match: within(current) },
      { $group: { _id: byMonth, count: { $sum: 1 } } },
    ]),
    paidOrders(current),
    paidOrders(previous),
    newCustomers(current),
    newCustomers(previous),
    Order.aggregate<{ name: string; revenue: number; orders: number }>([
      { $match: { status: 'paid', ...within(current) } },
      { $group: { _id: '$item', revenue: { $sum: '$amount' }, orders: { $sum: 1 } } },
      { $sort: { revenue: -1, _id: 1 } },
      { $limit: 6 },
      { $project: { _id: 0, name: '$_id', revenue: 1, orders: 1 } },
    ]),
    Order.aggregate<{ id: string; name: string; revenue: number; orders: number }>([
      { $match: { status: 'paid', ...within(current) } },
      {
        $group: {
          _id: '$customer.id',
          name: { $last: '$customer.name' },
          revenue: { $sum: '$amount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1, _id: 1 } },
      { $limit: 6 },
      { $project: { _id: 0, id: '$_id', name: 1, revenue: 1, orders: 1 } },
    ]),
  ]);

  const customersIn = new Map(customersMonthly.map((row) => [row._id, row.count]));
  const average = (total: { revenue: number; orders: number }) =>
    total.orders === 0 ? 0 : Math.round((total.revenue / total.orders) * 100) / 100;

  return {
    totals: {
      revenue: { value: paid.revenue, change: change(paid.revenue, paidBefore.revenue) },
      orders: { value: paid.orders, change: change(paid.orders, paidBefore.orders) },
      averageOrder: { value: average(paid), change: change(average(paid), average(paidBefore)) },
      newCustomers: { value: customers, change: change(customers, customersBefore) },
    },
    months: lastFullMonths(count, now).map((month) => ({
      month,
      revenue: monthly.get(month)?.revenue ?? 0,
      orders: monthly.get(month)?.orders ?? 0,
      newCustomers: customersIn.get(month) ?? 0,
    })),
    topItems: items,
    topCustomers,
  };
}
