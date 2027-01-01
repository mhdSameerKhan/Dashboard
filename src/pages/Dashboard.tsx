import { useState } from 'react';
import { CircleCheckBig, CircleDollarSign, ShoppingBag, UserPlus } from 'lucide-react';
import { Link } from 'react-router';
import { reportsApi, tasksApi } from '@/api';
import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { MonthChart } from '@/components/charts/MonthChart';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorFallback } from '@/components/shared/ErrorFallback';
import { OrderLines } from '@/components/shared/OrderLines';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { stateLabel } from '@/components/shared/StatusBadge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/config/constants';
import { useApi } from '@/hooks/useApi';
import { usePermissions } from '@/hooks/usePermissions';
import {
  formatCompactCurrency,
  formatDueDate,
  formatLongMonth,
  formatNumber,
  formatWholeCurrency,
} from '@/lib/format';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { Task } from '@/types';

const COMPARED = 'vs previous 30 days';

function UpcomingTasks({ tasks, onDone }: { tasks: Task[]; onDone: () => void }) {
  const { can } = usePermissions();
  const [busyId, setBusyId] = useState('');

  const complete = async (task: Task) => {
    setBusyId(task.id);
    try {
      await tasksApi.update(task.id, { status: 'completed' });
      toast.success('Task completed');
      onDone();
    } catch (error) {
      setBusyId('');
      toast.error(error);
    }
  };

  return (
    <ul className="divide-y">
      {tasks.map((task) => {
        const isLate = !!task.dueDate && new Date(task.dueDate) < new Date();
        return (
          <li key={task.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <input
              type="checkbox"
              aria-label={`Complete "${task.title}"`}
              checked={busyId === task.id}
              disabled={!can('tasks:edit') || busyId !== ''}
              onChange={() => void complete(task)}
              className="accent-primary mt-0.5 size-4 shrink-0"
            />
            <div className="min-w-0 text-sm">
              <p className={cn(busyId === task.id && 'text-muted-foreground line-through')}>
                {task.title}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                <span className={cn(isLate && 'text-destructive font-medium')}>
                  {isLate && 'Overdue: '}
                  {task.dueDate && formatDueDate(task.dueDate)}
                </span>{' '}
                · {stateLabel(task.priority)} priority
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const SeeAll = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    aria-label={label}
    className={cn(
      buttonVariants({ variant: 'ghost', size: 'sm' }),
      'text-muted-foreground -mt-1 -mr-1.5'
    )}
  >
    See all
  </Link>
);

export default function Dashboard() {
  const { data, error, reload } = useApi('dashboard', reportsApi.dashboard);

  if (error && !data) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <Card>
          <ErrorFallback message={error} onRetry={reload} />
        </Card>
      </>
    );
  }

  const stats = data?.stats;

  return (
    <>
      <PageHeader title="Dashboard" description="How the last 30 days went, and what is next." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          icon={CircleDollarSign}
          value={stats && formatWholeCurrency(stats.revenue.value)}
          change={stats?.revenue.change}
          note={COMPARED}
        />
        <StatCard
          label="Paid orders"
          icon={ShoppingBag}
          value={stats && formatNumber(stats.orders.value)}
          change={stats?.orders.change}
          note={COMPARED}
        />
        <StatCard
          label="New customers"
          icon={UserPlus}
          value={stats && formatNumber(stats.newCustomers.value)}
          change={stats?.newCustomers.change}
          note={COMPARED}
        />
        <StatCard
          label="Open tasks"
          icon={CircleCheckBig}
          value={stats && formatNumber(stats.openTasks.value)}
          note={
            stats?.openTasks.overdue ? `${stats.openTasks.overdue} overdue` : 'Nothing is overdue'
          }
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Revenue by month"
          description="Paid orders in the last 12 full months"
          isLoading={!data}
          table={{
            headers: ['Month', 'Revenue'],
            rows: (data?.revenueByMonth ?? []).map(({ month, revenue }) => [
              formatLongMonth(month),
              formatWholeCurrency(revenue),
            ]),
          }}
        >
          <MonthChart
            type="area"
            label="Revenue"
            data={(data?.revenueByMonth ?? []).map(({ month, revenue }) => ({
              month,
              value: revenue,
            }))}
            formatValue={formatWholeCurrency}
            formatTick={formatCompactCurrency}
          />
        </ChartCard>

        <Card>
          <CardHeader
            title="Customers by status"
            description="Everyone in the list today"
            action={<SeeAll to={ROUTES.CUSTOMERS} label="See all customers" />}
          />
          <CardContent>
            <BarList
              empty="No customers yet."
              items={data?.customersByStatus.map(({ status, count }) => ({
                key: status,
                label: (
                  <Link
                    to={`${ROUTES.CUSTOMERS}?status=${status}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {stateLabel(status)}
                  </Link>
                ),
                value: count,
                text: formatNumber(count),
              }))}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Latest orders"
            action={<SeeAll to={ROUTES.ORDERS} label="See all orders" />}
          />
          <CardContent>
            {!data ? (
              <Skeleton className="h-64" />
            ) : data.recentOrders.length === 0 ? (
              <EmptyState icon={ShoppingBag} title="No orders yet" />
            ) : (
              <OrderLines orders={data.recentOrders} showCustomer />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Next tasks"
            action={<SeeAll to={ROUTES.TASKS} label="See all tasks" />}
          />
          <CardContent>
            {!data ? (
              <Skeleton className="h-64" />
            ) : data.upcomingTasks.length === 0 ? (
              <EmptyState icon={CircleCheckBig} title="Nothing left to do" />
            ) : (
              <UpcomingTasks
                key={data.upcomingTasks.map(({ id }) => id).join()}
                tasks={data.upcomingTasks}
                onDone={reload}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
