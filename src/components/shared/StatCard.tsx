import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardProps {
  label: string;
  icon: LucideIcon;
  /** Leave it out while loading. */
  value?: string;
  /** In percent, or null when there is nothing to compare with. */
  change?: number | null;
  /** What the change is compared with, or any other short remark. */
  note: string;
}

function Change({ change }: { change: number | null }) {
  const Icon = change === null || change === 0 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  const colour =
    change === null || change === 0
      ? 'text-muted-foreground'
      : change > 0
        ? 'text-success'
        : 'text-destructive';

  return (
    <span className="text-foreground inline-flex items-center gap-0.5 font-medium tabular-nums">
      <Icon aria-hidden="true" className={`size-3.5 ${colour}`} />
      {change === null ? 'New' : `${change > 0 ? '+' : ''}${change}%`}
    </span>
  );
}

export function StatCard({ label, icon: Icon, value, change, note }: StatCardProps) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-muted-foreground text-sm">{label}</h2>
        <Icon aria-hidden="true" className="text-muted-foreground size-4" />
      </div>
      {value === undefined ? (
        <>
          <Skeleton className="mt-3 h-7 w-24" />
          <Skeleton className="mt-3 h-4 w-32" />
        </>
      ) : (
        <>
          <p className="font-heading mt-2 text-2xl font-semibold tracking-tight">{value}</p>
          <p className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
            {change !== undefined && <Change change={change} />}
            <span>{note}</span>
          </p>
        </>
      )}
    </Card>
  );
}
