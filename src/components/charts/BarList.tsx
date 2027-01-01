import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface BarListProps {
  /** Leave it out while loading. */
  items?: { key: string; label: ReactNode; value: number; text: string }[];
  empty: string;
}

/** Compares a few things by size. The value is always written next to its bar. */
export function BarList({ items, empty }: BarListProps) {
  if (!items) {
    return (
      <div className="space-y-5">
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-8" />
        ))}
      </div>
    );
  }
  if (items.length === 0) return <p className="text-muted-foreground text-sm">{empty}</p>;

  const largest = Math.max(...items.map(({ value }) => value));

  return (
    <ul className="space-y-4">
      {items.map(({ key, label, value, text }) => (
        <li key={key}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="min-w-0 truncate">{label}</span>
            <span className="font-medium tabular-nums">{text}</span>
          </div>
          <div className="bg-muted mt-1.5 h-2 overflow-hidden rounded-r-full">
            <div
              className="bg-chart-1 h-full rounded-r-full"
              style={{ width: `${Math.max(1, (value / largest) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
