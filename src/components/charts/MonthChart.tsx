import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatLongMonth, formatMonth } from '@/lib/format';

interface MonthChartProps {
  type: 'area' | 'bar';
  /** Months are written as "2026-04". */
  data: { month: string; value: number }[];
  /** What is counted, for example "Revenue". */
  label: string;
  formatValue: (value: number) => string;
  /** A shorter form for the axis. */
  formatTick?: (value: number) => string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly { value?: unknown }[];
  month?: unknown;
  label: string;
  formatValue: (value: number) => string;
}

function ChartTooltip({ active, payload, month, label, formatValue }: ChartTooltipProps) {
  const value = payload?.[0]?.value;
  if (!active || typeof value !== 'number') return null;

  return (
    <div className="bg-popover text-popover-foreground ring-foreground/10 rounded-lg px-3 py-2 text-xs shadow-md ring-1">
      <p className="text-muted-foreground">{formatLongMonth(String(month))}</p>
      <p className="mt-1 flex items-center gap-2">
        <span aria-hidden="true" className="bg-chart-1 h-0.5 w-3 rounded-full" />
        <span className="text-sm font-semibold">{formatValue(value)}</span>
        <span className="text-muted-foreground">{label}</span>
      </p>
    </div>
  );
}

/** Round steps for the axis, such as 0, 5K, 10K. Counts never get steps below 1. */
function axisTicks(largestValue: number): number[] {
  const largest = Math.max(largestValue, 1);
  const rough = largest / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const steps = [1, 2, 5, 10].map((factor) => factor * power);
  const step = Math.max(1, steps.find((candidate) => candidate >= rough) ?? rough);
  return Array.from({ length: Math.ceil(largest / step) + 1 }, (_, index) => index * step);
}

/** One value for each month, as a line with a light area or as bars. */
export function MonthChart({
  type,
  data,
  label,
  formatValue,
  formatTick = formatValue,
}: MonthChartProps) {
  const isArea = type === 'area';
  const Chart = isArea ? AreaChart : BarChart;
  const ticks = axisTicks(Math.max(0, ...data.map(({ value }) => value)));

  return (
    <div className="h-64 text-xs">
      <ResponsiveContainer width="100%" height="100%">
        <Chart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="month"
            tickFormatter={formatMonth}
            tickLine={false}
            axisLine={{ stroke: 'var(--input)' }}
            tick={{ fill: 'var(--muted-foreground)' }}
            tickMargin={8}
            minTickGap={12}
            padding={isArea ? { left: 8, right: 8 } : undefined}
          />
          <YAxis
            tickFormatter={formatTick}
            tickLine={false}
            axisLine={false}
            ticks={ticks}
            domain={[0, ticks.at(-1) ?? 1]}
            tick={{ fill: 'var(--muted-foreground)' }}
            width={44}
          />
          <Tooltip
            cursor={isArea ? { stroke: 'var(--input)' } : { fill: 'var(--muted)', opacity: 0.6 }}
            content={({ active, payload, label: month }) => (
              <ChartTooltip {...{ active, payload, month, label, formatValue }} />
            )}
          />
          {isArea ? (
            <Area
              type="monotone"
              dataKey="value"
              stroke="var(--chart-1)"
              strokeWidth={2}
              fill="var(--chart-1)"
              fillOpacity={0.1}
              activeDot={{ r: 4, stroke: 'var(--card)', strokeWidth: 2 }}
            />
          ) : (
            <Bar dataKey="value" fill="var(--chart-1)" maxBarSize={24} radius={[4, 4, 0, 0]} />
          )}
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}
