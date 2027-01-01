import { useState, type ReactNode } from 'react';
import { ChartLine, Table as TableIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface ChartCardProps {
  title: string;
  description?: string;
  /** The same numbers as a table: the headers and one list of cells for each row. */
  table: { headers: string[]; rows: string[][] };
  isLoading: boolean;
  children: ReactNode;
  className?: string;
}

/** A chart with a button that shows its exact numbers as a table. */
export function ChartCard({
  title,
  description,
  table,
  isLoading,
  children,
  className,
}: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <Card className={className}>
      <CardHeader
        title={title}
        description={description}
        action={
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground -mt-1.5 -mr-1.5"
            aria-label={`${title}: show as ${showTable ? 'chart' : 'table'}`}
            onClick={() => setShowTable(!showTable)}
          >
            {showTable ? <ChartLine /> : <TableIcon />}
          </Button>
        }
      />
      <div className="p-5">
        {isLoading ? (
          <Skeleton className="h-64" />
        ) : showTable ? (
          <div className="h-64 overflow-y-auto" tabIndex={0} role="region" aria-label={title}>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {table.headers.map((header, column) => (
                    <TableHead key={header} className={column > 0 ? 'text-right' : undefined}>
                      {header}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {table.rows.map((row) => (
                  <TableRow key={row[0]}>
                    {row.map((cell, column) => (
                      <TableCell
                        key={table.headers[column]}
                        className={column > 0 ? 'text-right tabular-nums' : undefined}
                      >
                        {cell}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          children
        )}
      </div>
    </Card>
  );
}
