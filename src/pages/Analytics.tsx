import { CircleDollarSign, Receipt, ShoppingBag, UserPlus } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { reportsApi } from '@/api';
import { BarList } from '@/components/charts/BarList';
import { ChartCard } from '@/components/charts/ChartCard';
import { MonthChart } from '@/components/charts/MonthChart';
import { ErrorFallback } from '@/components/shared/ErrorFallback';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ROUTES } from '@/config/constants';
import { useApi } from '@/hooks/useApi';
import {
  formatCompactCurrency,
  formatLongMonth,
  formatNumber,
  formatWholeCurrency,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import type { AnalyticsData } from '@/types';

const PERIODS = [
  { value: '6', label: 'Last 6 months' },
  { value: '12', label: 'Last 12 months' },
];

interface Measure {
  key: 'revenue' | 'orders' | 'newCustomers';
  title: string;
  label: string;
  formatValue: (value: number) => string;
  formatTick?: (value: number) => string;
}

const MEASURES: Measure[] = [
  {
    key: 'revenue',
    title: 'Revenue',
    label: 'Revenue',
    formatValue: formatWholeCurrency,
    formatTick: formatCompactCurrency,
  },
  { key: 'orders', title: 'Paid orders', label: 'Paid orders', formatValue: formatNumber },
  {
    key: 'newCustomers',
    title: 'New customers',
    label: 'New customers',
    formatValue: formatNumber,
  },
];

function MeasureChart({ measure, months }: { measure: Measure; months?: AnalyticsData['months'] }) {
  const { key, title, label, formatValue, formatTick } = measure;

  return (
    <ChartCard
      className={cn(key === 'revenue' && 'lg:col-span-2')}
      title={title}
      description="By month"
      isLoading={!months}
      table={{
        headers: ['Month', label],
        rows: (months ?? []).map((row) => [formatLongMonth(row.month), formatValue(row[key])]),
      }}
    >
      <MonthChart
        type="bar"
        label={label}
        data={(months ?? []).map((row) => ({ month: row.month, value: row[key] }))}
        formatValue={formatValue}
        formatTick={formatTick}
      />
    </ChartCard>
  );
}

const orderCount = (count: number) => `${formatNumber(count)} ${count === 1 ? 'order' : 'orders'}`;

export default function Analytics() {
  const [params, setParams] = useSearchParams();
  const period = params.get('months') === '6' ? '6' : '12';
  const { data, error, isLoading, reload } = useApi(period, () =>
    reportsApi.analytics(Number(period))
  );
  const totals = data?.totals;
  const note = `vs the ${period} months before`;

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Full months only. The current month is not included."
      >
        <Select
          items={PERIODS}
          value={period}
          onValueChange={(value) =>
            setParams(value === '6' ? { months: '6' } : {}, { replace: true })
          }
        >
          <SelectTrigger aria-label="Period">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="end">
            {PERIODS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHeader>

      {error ? (
        <Card>
          <ErrorFallback message={error} onRetry={reload} />
        </Card>
      ) : (
        // The last numbers stay visible, a little lighter, until the new ones are here.
        <div
          aria-busy={isLoading}
          className={cn('space-y-6 transition-opacity', isLoading && data && 'opacity-50')}
        >
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard
              label="Revenue"
              icon={CircleDollarSign}
              value={totals && formatWholeCurrency(totals.revenue.value)}
              change={totals?.revenue.change}
              note={note}
            />
            <StatCard
              label="Paid orders"
              icon={ShoppingBag}
              value={totals && formatNumber(totals.orders.value)}
              change={totals?.orders.change}
              note={note}
            />
            <StatCard
              label="Average order"
              icon={Receipt}
              value={totals && formatWholeCurrency(totals.averageOrder.value)}
              change={totals?.averageOrder.change}
              note={note}
            />
            <StatCard
              label="New customers"
              icon={UserPlus}
              value={totals && formatNumber(totals.newCustomers.value)}
              change={totals?.newCustomers.change}
              note={note}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {MEASURES.map((measure) => (
              <MeasureChart key={measure.key} measure={measure} months={data?.months} />
            ))}

            <Card>
              <CardHeader title="Best sellers" description="Revenue by product or service" />
              <CardContent>
                <BarList
                  empty="No paid orders in this period."
                  items={data?.topItems.map(({ name, revenue, orders }) => ({
                    key: name,
                    label: (
                      <>
                        {name} <span className="text-muted-foreground">· {orderCount(orders)}</span>
                      </>
                    ),
                    value: revenue,
                    text: formatWholeCurrency(revenue),
                  }))}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader title="Best customers" description="Revenue by customer" />
              <CardContent>
                <BarList
                  empty="No paid orders in this period."
                  items={data?.topCustomers.map(({ id, name, revenue, orders }) => ({
                    key: id,
                    label: (
                      <>
                        <Link
                          to={`${ROUTES.CUSTOMERS}/${id}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {name}
                        </Link>{' '}
                        <span className="text-muted-foreground">· {orderCount(orders)}</span>
                      </>
                    ),
                    value: revenue,
                    text: formatWholeCurrency(revenue),
                  }))}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
