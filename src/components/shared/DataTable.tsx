import type { ReactNode } from 'react';
import { ErrorFallback } from '@/components/shared/ErrorFallback';
import { Pagination } from '@/components/shared/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { Page } from '@/types';

export interface Column<T> {
  header: string;
  cell: (item: T) => ReactNode;
  /** For example "hidden md:table-cell" or "text-right". Used for the header and the cells. */
  className?: string;
  /** Keeps the header for screen readers only, for example above a button. */
  hideHeader?: boolean;
}

interface DataTableProps<T> {
  /** What the table contains, for screen readers. */
  label: string;
  columns: Column<T>[];
  page: Page<T> | undefined;
  isLoading: boolean;
  error: string | undefined;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  empty: ReactNode;
}

const HEAD = 'px-2.5 text-xs text-muted-foreground first:pl-4 last:pr-3 sm:px-4';
const CELL = 'px-2.5 py-2.5 first:pl-4 last:pr-3 sm:px-4';

/** A table that also takes care of loading, errors, an empty list and the page buttons. */
export function DataTable<T extends { id: string }>({
  label,
  columns,
  page,
  isLoading,
  error,
  onRetry,
  onPageChange,
  empty,
}: DataTableProps<T>) {
  if (error) return <ErrorFallback message={error} onRetry={onRetry} />;
  if (page?.data.length === 0 && !isLoading) return empty;

  return (
    <div aria-busy={isLoading}>
      {/* The last rows stay visible, a little lighter, until the next ones are here. */}
      <div className={cn('transition-opacity', isLoading && page && 'opacity-50')}>
        <Table aria-label={label}>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map(({ header, className, hideHeader }) => (
                <TableHead key={header} className={cn(HEAD, className)}>
                  {hideHeader ? <span className="sr-only">{header}</span> : header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {page
              ? page.data.map((item) => (
                  <TableRow key={item.id}>
                    {columns.map(({ header, cell, className }) => (
                      <TableCell key={header} className={cn(CELL, className)}>
                        {cell(item)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : Array.from({ length: 8 }, (_, row) => (
                  <TableRow key={row}>
                    {columns.map(({ header, className }) => (
                      <TableCell key={header} className={cn(CELL, className)}>
                        <Skeleton className="my-1.5 h-4 w-full max-w-28" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

      {page && <Pagination {...page} onPageChange={onPageChange} />}
    </div>
  );
}
