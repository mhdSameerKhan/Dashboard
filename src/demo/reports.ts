import type { AnalyticsData, DashboardData, Order, Stat } from '@/types';
import { change, lastFullMonths, monthKey, startOfMonth } from '../../shared/months';
import { store } from './store';

// The same numbers as server/services/dashboard.service.ts, counted from the sample data.

const DAY = 24 * 60 * 60 * 1000;

const between = <T extends { createdAt: string }>(items: T[], from: Date, to: Date) =>
  items.filter(({ createdAt }) => {
    const time = new Date(createdAt).getTime();
    return time >= from.getTime() && time < to.getTime();
  });

const sum = (orders: Order[]) => orders.reduce((total, order) => total + order.amount, 0);
const average = (orders: Order[]) =>
  orders.length === 0 ? 0 : Math.round((sum(orders) / orders.length) * 100) / 100;
const stat = (value: number, before: number): Stat => ({ value, change: change(value, before) });
const inMonth = (month: string) => (item: { createdAt: string }) =>
  monthKey(new Date(item.createdAt)) === month;

/** Adds up paid orders by a key and returns the six largest. */
function largest(
  orders: Order[],
  keyOf: (order: Order) => string,
  nameOf: (order: Order) => string
) {
  const groups = new Map<string, { id: string; name: string; revenue: number; orders: number }>();
  for (const order of orders) {
    const id = keyOf(order);
    const group = groups.get(id) ?? { id, name: nameOf(order), revenue: 0, orders: 0 };
    group.revenue += order.amount;
    group.orders += 1;
    groups.set(id, group);
  }
  return [...groups.values()]
    .sort((a, b) => b.revenue - a.revenue || (a.id < b.id ? -1 : 1))
    .slice(0, 6);
}

export const byNewest = <T extends { createdAt: string }>(items: T[]) =>
  items.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

/** Earliest due date first. Like in the database, tasks without a date come before all others. */
export const byDueDate = <T extends { id: string; dueDate: string | null }>(items: T[]) =>
  items.toSorted(
    (a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? '') || a.id.localeCompare(b.id)
  );

export function getDashboard(now = new Date()): DashboardData {
  const from = new Date(now.getTime() - 30 * DAY);
  const before = new Date(now.getTime() - 60 * DAY);
  const paid = store.orders.filter((order) => order.status === 'paid');
  const current = between(paid, from, now);
  const previous = between(paid, before, from);
  const open = store.tasks.filter((task) => task.status !== 'completed');

  return {
    stats: {
      revenue: stat(sum(current), sum(previous)),
      orders: stat(current.length, previous.length),
      newCustomers: stat(
        between(store.customers, from, now).length,
        between(store.customers, before, from).length
      ),
      openTasks: {
        value: open.length,
        overdue: open.filter((task) => task.dueDate && new Date(task.dueDate) < now).length,
      },
    },
    revenueByMonth: lastFullMonths(12, now).map((month) => ({
      month,
      revenue: sum(paid.filter(inMonth(month))),
    })),
    customersByStatus: (['active', 'lead', 'inactive', 'churned'] as const)
      .map((status) => ({
        status,
        count: store.customers.filter((customer) => customer.status === status).length,
      }))
      .filter(({ count }) => count > 0),
    recentOrders: byNewest(store.orders).slice(0, 6),
    upcomingTasks: byDueDate(open.filter((task) => task.dueDate)).slice(0, 5),
  };
}

export function getAnalytics(count: number, now = new Date()): AnalyticsData {
  const from = startOfMonth(now, -count);
  const to = startOfMonth(now);
  const before = startOfMonth(now, -2 * count);
  const paid = store.orders.filter((order) => order.status === 'paid');
  const current = between(paid, from, to);
  const previous = between(paid, before, from);

  return {
    totals: {
      revenue: stat(sum(current), sum(previous)),
      orders: stat(current.length, previous.length),
      averageOrder: stat(average(current), average(previous)),
      newCustomers: stat(
        between(store.customers, from, to).length,
        between(store.customers, before, from).length
      ),
    },
    months: lastFullMonths(count, now).map((month) => {
      const orders = current.filter(inMonth(month));
      return {
        month,
        revenue: sum(orders),
        orders: orders.length,
        newCustomers: store.customers.filter(inMonth(month)).length,
      };
    }),
    topItems: largest(
      current,
      (order) => order.item,
      (order) => order.item
    ).map(({ name, revenue, orders }) => ({ name, revenue, orders })),
    topCustomers: largest(
      current,
      (order) => order.customer.id,
      (order) => order.customer.name
    ),
  };
}
