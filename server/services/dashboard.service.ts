import { User } from '../models/User.model.js';
import { Activity } from '../models/Activity.model.js';
import { Task } from '../models/Task.model.js';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalCustomers: number;
  totalCustomersTrend: number;   // % change vs. last period
  activeLeads: number;
  activeLeadsTrend: number;
  revenue: number;
  revenueTrend: number;
  pendingTasks: number;
  pendingTasksTrend: number;
  conversionRate: number;
  conversionRateTrend: number;
}

export interface MonthlyRevenuePoint {
  name: string; // "Jan", "Feb", etc.
  value: number;
}

export interface UsersByRolePoint {
  name: string;
  value: number;
}

export interface ActivityItem {
  id: string;
  type: string;
  actor: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
  message: string;
  target: string;
  createdAt: string;
}

export interface UpcomingTask {
  id: string;
  title: string;
  priority: string;
  status: string;
  dueDate: string | null;
}

export interface DashboardData {
  stats: DashboardStats;
  revenueByMonth: MonthlyRevenuePoint[];
  usersByRole: UsersByRolePoint[];
  recentActivity: ActivityItem[];
  upcomingTasks: UpcomingTask[];
}

// ─── Helper ───────────────────────────────────────────────────────────────────

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                     'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function trendPercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100 * 10) / 10;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date();

  // Current period: this calendar month
  const currentPeriodStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // Previous period: last calendar month
  const prevPeriodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevPeriodEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

  // ── Run all aggregations in parallel ────────────────────────────────────────

  const [
    totalCustomers,
    prevTotalCustomers,
    activeUsers,         // "leads" = active non-admin users
    prevActiveUsers,
    pendingTasks,
    prevPendingTasks,
    completedTasks,
    totalTasks,
    prevCompletedTasks,
    prevTotalTasks,
  ] = await Promise.all([
    // Total customers (active users)
    User.countDocuments({ isActive: true }),

    // Previous period customers
    User.countDocuments({ isActive: true, createdAt: { $lt: currentPeriodStart } }),

    // Active leads (active users created this month — represent new acquisitions)
    User.countDocuments({ isActive: true, createdAt: { $gte: currentPeriodStart } }),

    // Previous period leads
    User.countDocuments({
      isActive: true,
      createdAt: { $gte: prevPeriodStart, $lte: prevPeriodEnd },
    }),

    // Pending tasks
    Task.countDocuments({ status: { $in: ['pending', 'in_progress'] } }),

    // Previous period pending tasks
    Task.countDocuments({
      status: { $in: ['pending', 'in_progress'] },
      createdAt: { $lt: currentPeriodStart },
    }),

    // Completed tasks this period (for conversion rate calc)
    Task.countDocuments({ status: 'completed', updatedAt: { $gte: currentPeriodStart } }),

    // Total tasks this period (for conversion rate)
    Task.countDocuments({ createdAt: { $gte: currentPeriodStart } }),

    // Previous period completed tasks
    Task.countDocuments({
      status: 'completed',
      updatedAt: { $gte: prevPeriodStart, $lte: prevPeriodEnd },
    }),

    // Previous period total tasks
    Task.countDocuments({
      createdAt: { $gte: prevPeriodStart, $lte: prevPeriodEnd },
    }),
  ]);

  // Revenue: aggregate from activity logs (deal_closed events store revenue in metadata)
  const [currentRevenue, prevRevenue] = await Promise.all([
    Activity.aggregate([
      { $match: { type: 'deal_closed', createdAt: { $gte: currentPeriodStart } } },
      { $group: { _id: null, total: { $sum: '$metadata.amount' } } },
    ]),
    Activity.aggregate([
      {
        $match: {
          type: 'deal_closed',
          createdAt: { $gte: prevPeriodStart, $lte: prevPeriodEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$metadata.amount' } } },
    ]),
  ]);

  const revenueNow = currentRevenue[0]?.total ?? 0;
  const revenuePrev = prevRevenue[0]?.total ?? 0;

  const conversionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 1000) / 10 : 0;
  const prevConversionRate =
    prevTotalTasks > 0
      ? Math.round((prevCompletedTasks / prevTotalTasks) * 1000) / 10
      : 0;

  return {
    totalCustomers,
    totalCustomersTrend: trendPercent(totalCustomers, prevTotalCustomers),
    activeLeads: activeUsers,
    activeLeadsTrend: trendPercent(activeUsers, prevActiveUsers),
    revenue: revenueNow,
    revenueTrend: trendPercent(revenueNow, revenuePrev),
    pendingTasks,
    pendingTasksTrend: trendPercent(pendingTasks, prevPendingTasks),
    conversionRate,
    conversionRateTrend: trendPercent(conversionRate, prevConversionRate),
  };
}

// ─── Revenue by Month (last 12 months) ────────────────────────────────────────

export async function getRevenueByMonth(): Promise<MonthlyRevenuePoint[]> {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const result = await Activity.aggregate([
    {
      $match: {
        type: 'deal_closed',
        createdAt: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        total: { $sum: '$metadata.amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Build a full 12-month series, filling 0 for months with no data
  const now = new Date();
  const months: MonthlyRevenuePoint[] = [];

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1; // 1-indexed
    const found = result.find((r) => r._id.year === year && r._id.month === month);
    months.push({
      name: MONTH_NAMES[month - 1],
      value: found?.total ?? 0,
    });
  }

  return months;
}

// ─── Users by Role ────────────────────────────────────────────────────────────

export async function getUsersByRole(): Promise<UsersByRolePoint[]> {
  const result = await User.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$role', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin',
    sales_manager: 'Sales Manager',
    sales_agent: 'Sales Agent',
  };

  return result.map((r) => ({
    name: ROLE_LABELS[r._id] ?? r._id,
    value: r.count,
  }));
}

// ─── Recent Activity ──────────────────────────────────────────────────────────

export async function getRecentActivity(limit = 10): Promise<ActivityItem[]> {
  const activities = await Activity.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return activities.map((a) => ({
    id: a._id.toString(),
    type: a.type,
    actor: a.actor,
    message: a.message,
    target: a.target,
    createdAt: a.createdAt.toISOString(),
  }));
}

// ─── Upcoming Tasks ───────────────────────────────────────────────────────────

export async function getUpcomingTasks(userId: string, limit = 5): Promise<UpcomingTask[]> {
  const now = new Date();

  // Fetch tasks assigned to this user OR created by this user that are pending/in-progress
  const tasks = await Task.find({
    status: { $in: ['pending', 'in_progress'] },
    $or: [{ assignedTo: userId }, { createdBy: userId }],
    $or: [{ dueDate: { $gte: now } }, { dueDate: { $exists: false } }],
  })
    .sort({ dueDate: 1, createdAt: 1 })
    .limit(limit)
    .lean();

  return tasks.map((t) => ({
    id: t._id.toString(),
    title: t.title,
    priority: t.priority,
    status: t.status,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
  }));
}

// ─── Combined Dashboard ───────────────────────────────────────────────────────

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [stats, revenueByMonth, usersByRole, recentActivity, upcomingTasks] =
    await Promise.all([
      getDashboardStats(),
      getRevenueByMonth(),
      getUsersByRole(),
      getRecentActivity(5),
      getUpcomingTasks(userId, 5),
    ]);

  return {
    stats,
    revenueByMonth,
    usersByRole,
    recentActivity,
    upcomingTasks,
  };
}
