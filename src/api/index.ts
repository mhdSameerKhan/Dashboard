import type {
  Activity,
  AnalyticsData,
  Customer,
  CustomerInput,
  CustomerProfile,
  DashboardData,
  ListQuery,
  NoteInput,
  Order,
  OrderInput,
  Page,
  ProfileInput,
  Session,
  Task,
  TaskInput,
  User,
  UserInput,
} from '@/types';
import { http } from './client';

/** The requests that every list has in common. */
const resource = <T, Input extends object>(path: string) => ({
  list: (query: ListQuery = {}) => http.get<Page<T>>(path, query),
  create: (input: Input) => http.post(path, input),
  update: (id: string, input: Partial<Input>) => http.patch(`${path}/${id}`, input),
  remove: (id: string) => http.delete(`${path}/${id}`),
});

export const customersApi = {
  ...resource<Customer, CustomerInput>('/customers'),
  profile: (id: string) => http.get<CustomerProfile>(`/customers/${id}`),
  addNote: (id: string, input: NoteInput) => http.post(`/customers/${id}/notes`, input),
};

export const ordersApi = resource<Order, OrderInput>('/orders');

export const tasksApi = resource<Task, TaskInput>('/tasks');

export const usersApi = {
  ...resource<User, UserInput & { isActive?: boolean }>('/users'),
  setPassword: (id: string, password: string) =>
    http.post(`/users/${id}/reset-password`, { password }),
};

export const reportsApi = {
  dashboard: () => http.get<DashboardData>('/dashboard'),
  analytics: (months: number) => http.get<AnalyticsData>('/analytics', { months }),
  activity: () => http.get<{ activity: Activity[] }>('/activity'),
};

export const authApi = {
  login: (input: { email: string; password: string; rememberMe: boolean }) =>
    http.post<Session>('/auth/login', input),
  register: (input: ProfileInput & { password: string; confirmPassword: string }) =>
    http.post<Session>('/auth/register', input),
  logout: () => http.post('/auth/logout'),
  me: () => http.get<{ user: User }>('/auth/me'),
  updateProfile: (input: ProfileInput) => http.patch<{ user: User }>('/auth/me', input),
  changePassword: (input: { currentPassword: string; password: string }) =>
    http.post('/auth/change-password', input),
  forgotPassword: (email: string) => http.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, input: { password: string; confirmPassword: string }) =>
    http.post(`/auth/reset-password/${token}`, input),
};
