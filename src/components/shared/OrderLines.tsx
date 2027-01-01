import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Order } from '@/types';

interface OrderLinesProps {
  orders: Order[];
  /** Leave it out on a customer's own page. */
  showCustomer?: boolean;
}

/** A short list of orders. The full table with filters is on the orders page. */
export function OrderLines({ orders, showCustomer = false }: OrderLinesProps) {
  return (
    <ul className="divide-y">
      {orders.map((order) => (
        <li
          key={order.id}
          className="flex items-center justify-between gap-4 py-2.5 text-sm first:pt-0 last:pb-0"
        >
          <div className="min-w-0">
            <p className="truncate font-medium">
              {showCustomer ? order.customer.name : order.item}
            </p>
            <p className="text-muted-foreground text-xs sm:truncate">
              {order.number} · {showCustomer ? order.item : formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <StatusBadge state={order.status} />
            <span className="w-20 text-right font-medium tabular-nums">
              {formatCurrency(order.amount)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
