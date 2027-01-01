import type { UserRole } from '../../shared/permissions.js';

// The shapes that the API sends. Dates are ISO strings.

// ─── People ───────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export type CustomerStatus = 'active' | 'lead' | 'inactive' | 'churned';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  tags: string[];
  createdAt: string;
}

export type NoteType = 'note' | 'call' | 'email' | 'meeting';

/** One line in a customer's timeline. */
export interface Note {
  id: string;
  customerId: string;
  type: NoteType;
  text: string;
  author: string;
  createdAt: string;
}

export interface CustomerProfile {
  customer: Customer;
  notes: Note[];
  orders: Order[];
}

// ─── Work ─────────────────────────────────────────────────────────────────────

export type OrderStatus = 'paid' | 'pending' | 'refunded';

export interface Order {
  id: string;
  number: string;
  customer: { id: string; name: string };
  item: string;
  amount: number;
  status: OrderStatus;
  createdAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  assignee: { id: string; name: string } | null;
  createdAt: string;
}

export interface Activity {
  id: string;
  actor: string;
  message: string;
  target: string;
  createdAt: string;
}

// ─── Numbers ──────────────────────────────────────────────────────────────────

/** A number and its change in percent. `change` is null when there is nothing to compare with. */
export interface Stat {
  value: number;
  change: number | null;
}

export interface DashboardData {
  stats: {
    revenue: Stat;
    orders: Stat;
    newCustomers: Stat;
    openTasks: { value: number; overdue: number };
  };
  /** Months are written as "2026-04". */
  revenueByMonth: { month: string; revenue: number }[];
  customersByStatus: { status: CustomerStatus; count: number }[];
  recentOrders: Order[];
  upcomingTasks: Task[];
}

export interface AnalyticsData {
  totals: { revenue: Stat; orders: Stat; averageOrder: Stat; newCustomers: Stat };
  months: { month: string; revenue: number; orders: number; newCustomers: number }[];
  topItems: { name: string; revenue: number; orders: number }[];
  topCustomers: { id: string; name: string; revenue: number; orders: number }[];
}

// ─── Requests ─────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Page<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type ListQuery = Record<string, string | number | undefined>;

export interface Session {
  user: User;
  accessToken: string;
}

export type CustomerInput = Omit<Customer, 'id' | 'createdAt'>;
export type NoteInput = Pick<Note, 'type' | 'text'>;
export type OrderInput = Pick<Order, 'item' | 'amount' | 'status'> & { customerId: string };
export type TaskInput = Pick<Task, 'title' | 'priority' | 'status' | 'dueDate'>;
export type ProfileInput = Pick<User, 'firstName' | 'lastName' | 'email'>;
export type UserInput = ProfileInput & Pick<User, 'role'> & { password?: string };
