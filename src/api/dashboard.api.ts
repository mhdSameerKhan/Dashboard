import axiosInstance from './axios';

export interface DashboardStats {
  totalCustomers: number;
  totalCustomersTrend: number;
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
  name: string;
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
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  dueDate: string | null;
}

export interface DashboardData {
  stats: DashboardStats;
  revenueByMonth: MonthlyRevenuePoint[];
  usersByRole: UsersByRolePoint[];
  recentActivity: ActivityItem[];
  upcomingTasks: UpcomingTask[];
}

export const dashboardApi = {
  getDashboardData: async (): Promise<DashboardData> => {
    const response = await axiosInstance.get('/dashboard');
    return response.data.data;
  },
};
