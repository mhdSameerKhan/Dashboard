import { useEffect, useState } from 'react';
import { 
  Users, 
  Target, 
  DollarSign, 
  CheckCircle, 
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  MoreHorizontal,
  Loader2
} from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { dashboardApi, type DashboardData } from '@/api/dashboard.api';
import { getInitials } from '@/lib/utils';

// ─── Component ────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const dashboardData = await dashboardApi.getDashboardData();
        setData(dashboardData);
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">Loading your dashboard...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <div className="rounded-full bg-destructive/10 p-4 mb-4">
          <Activity className="h-8 w-8 text-destructive" />
        </div>
        <p className="text-lg font-medium">Failed to load dashboard</p>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-4" variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  const { stats, revenueByMonth, usersByRole, recentActivity, upcomingTasks } = data;

  // Format stats for rendering
  const statCards = [
    { 
      label: 'Total Customers', 
      value: stats.totalCustomers.toLocaleString(), 
      icon: Users, 
      trend: `${stats.totalCustomersTrend > 0 ? '+' : ''}${stats.totalCustomersTrend}%`, 
      isPositive: stats.totalCustomersTrend >= 0 
    },
    { 
      label: 'Leads', 
      value: stats.activeLeads.toLocaleString(), 
      icon: Target, 
      trend: `${stats.activeLeadsTrend > 0 ? '+' : ''}${stats.activeLeadsTrend}%`, 
      isPositive: stats.activeLeadsTrend >= 0 
    },
    { 
      label: 'Revenue', 
      value: `$${(stats.revenue / 1000).toFixed(1)}k`, 
      icon: DollarSign, 
      trend: `${stats.revenueTrend > 0 ? '+' : ''}${stats.revenueTrend}%`, 
      isPositive: stats.revenueTrend >= 0 
    },
    { 
      label: 'Tasks', 
      value: stats.pendingTasks.toLocaleString(), 
      icon: CheckCircle, 
      trend: `${stats.pendingTasksTrend > 0 ? '+' : ''}${stats.pendingTasksTrend}%`, 
      isPositive: stats.pendingTasksTrend <= 0 // fewer pending tasks is usually good
    },
    { 
      label: 'Conversion Rate', 
      value: `${stats.conversionRate}%`, 
      icon: Activity, 
      trend: `${stats.conversionRateTrend > 0 ? '+' : ''}${stats.conversionRateTrend}%`, 
      isPositive: stats.conversionRateTrend >= 0 
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's an overview of your CRM performance."
      />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-xl border border-border bg-card/50 p-6 shadow-sm backdrop-blur-sm transition-all hover:bg-card hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  {stat.label}
                </p>
                <div className="rounded-md bg-primary/10 p-2 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${stat.isPositive ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
                  {stat.isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {stat.trend}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Revenue Chart */}
        <div className="col-span-1 lg:col-span-4 rounded-xl border border-border bg-card shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h3 className="font-semibold tracking-tight text-foreground">Revenue Overview</h3>
              <p className="text-sm text-muted-foreground">Monthly recurring revenue (MRR)</p>
            </div>
            <Button variant="outline" size="sm">View Report</Button>
          </div>
          <div className="p-6 flex-1 min-h-[300px]">
            {revenueByMonth.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueByMonth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No revenue data available yet.
              </div>
            )}
          </div>
        </div>

        {/* Users by Role Chart (Replacing Leads by Source for now to show real data) */}
        <div className="col-span-1 lg:col-span-3 rounded-xl border border-border bg-card shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h3 className="font-semibold tracking-tight text-foreground">Users by Role</h3>
              <p className="text-sm text-muted-foreground">Current active team composition</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
          </div>
          <div className="p-6 flex-1 min-h-[300px]">
            {usersByRole.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={usersByRole} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="hsl(var(--primary))" 
                    radius={[4, 4, 0, 0]} 
                    barSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No user data available.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Activity & Tasks */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h3 className="font-semibold tracking-tight text-foreground">Recent Activity</h3>
              <p className="text-sm text-muted-foreground">Latest actions from your team</p>
            </div>
          </div>
          <div className="p-0">
            {recentActivity.length > 0 ? (
              <ul className="divide-y divide-border">
                {recentActivity.map((activity) => (
                  <li key={activity.id} className="flex items-start gap-4 p-6 hover:bg-muted/50 transition-colors">
                    <Avatar className="h-10 w-10 border border-border">
                      <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
                        {getInitials(`${activity.actor.firstName} ${activity.actor.lastName}`)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {activity.actor.firstName} {activity.actor.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {activity.message} <span className="font-medium text-foreground">{activity.target}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex h-32 items-center justify-center text-sm text-muted-foreground border-b border-border">
                No recent activity.
              </div>
            )}
          </div>
          <div className="border-t border-border p-4">
            <Button variant="ghost" className="w-full text-sm">View All Activity</Button>
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h3 className="font-semibold tracking-tight text-foreground">Upcoming Tasks</h3>
              <p className="text-sm text-muted-foreground">Your schedule for the next few days</p>
            </div>
            <Button size="sm">Add Task</Button>
          </div>
          <div className="p-0">
            {upcomingTasks.length > 0 ? (
              <ul className="divide-y divide-border">
                {upcomingTasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-4 p-6 hover:bg-muted/50 transition-colors group">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-input bg-transparent text-transparent group-hover:border-primary transition-colors cursor-pointer">
                      <CheckCircle className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none text-foreground">
                        {task.title}
                      </p>
                      <div className="flex items-center gap-3">
                        {task.dueDate && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                        task.priority === 'high' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' :
                        task.priority === 'medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                        'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex h-32 items-center justify-center text-sm text-muted-foreground border-b border-border">
                No upcoming tasks.
              </div>
            )}
          </div>
          <div className="border-t border-border p-4">
            <Button variant="ghost" className="w-full text-sm">View All Tasks</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
