import { Pencil, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { ordersApi } from '@/api';
import { ORDER_STATUS_OPTIONS, OrderDialog } from '@/components/forms/OrderDialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListToolbar } from '@/components/shared/ListToolbar';
import { PageHeader } from '@/components/shared/PageHeader';
import { RowActions } from '@/components/shared/RowActions';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/config/constants';
import { useApi } from '@/hooks/useApi';
import { useDialog } from '@/hooks/useDialog';
import { useListParams } from '@/hooks/useListParams';
import { usePermissions } from '@/hooks/usePermissions';
import { formatCurrency, formatDate } from '@/lib/format';
import { toast } from '@/lib/toast';
import type { Order } from '@/types';

export default function Orders() {
  const { can } = usePermissions();
  const list = useListParams();
  const { data, error, isLoading, reload } = useApi(list.key, () => ordersApi.list(list.query));
  const editor = useDialog<Order>();
  const remover = useDialog<Order>();

  const columns: Column<Order>[] = [
    {
      header: 'Order',
      cell: (order) => (
        <>
          <span className="block font-medium tabular-nums">{order.number}</span>
          <span className="text-muted-foreground block text-xs sm:hidden">
            {order.customer.name}
          </span>
        </>
      ),
    },
    {
      header: 'Customer',
      className: 'hidden sm:table-cell',
      cell: (order) => (
        <Link
          to={`${ROUTES.CUSTOMERS}/${order.customer.id}`}
          className="underline-offset-4 hover:underline"
        >
          {order.customer.name}
        </Link>
      ),
    },
    {
      header: 'Product or service',
      className: 'hidden lg:table-cell',
      cell: (order) => order.item,
    },
    {
      header: 'Date',
      className: 'hidden md:table-cell text-muted-foreground',
      cell: (order) => formatDate(order.createdAt),
    },
    { header: 'Status', cell: (order) => <StatusBadge state={order.status} /> },
    {
      header: 'Amount',
      className: 'text-right tabular-nums',
      cell: (order) => formatCurrency(order.amount),
    },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'w-12 text-right',
      cell: (order) => (
        <RowActions
          label={order.number}
          actions={[
            {
              label: 'Edit',
              icon: Pencil,
              onSelect: () => editor.show(order),
              hidden: !can('orders:edit'),
            },
            {
              label: 'Delete',
              icon: Trash2,
              onSelect: () => remover.show(order),
              hidden: !can('orders:delete'),
              destructive: true,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Orders" description="What was sold, to whom, and whether it is paid.">
        {can('orders:create') && (
          <Button onClick={() => editor.show()}>
            <Plus /> Add order
          </Button>
        )}
      </PageHeader>

      <Card>
        <ListToolbar
          list={list}
          searchLabel="Search orders"
          filters={[{ name: 'status', allLabel: 'All statuses', options: ORDER_STATUS_OPTIONS }]}
        />
        <DataTable
          label="Orders"
          columns={columns}
          page={data}
          isLoading={isLoading}
          error={error}
          onRetry={reload}
          onPageChange={(page) => list.setParam('page', String(page))}
          empty={
            <EmptyState
              icon={ShoppingBag}
              title={list.hasFilters ? 'No order matches this' : 'No orders yet'}
              description={
                list.hasFilters ? 'Try another search or another status.' : 'Add the first one.'
              }
            />
          }
        />
      </Card>

      <OrderDialog {...editor} onSaved={reload} />
      <ConfirmDialog
        open={remover.open}
        onOpenChange={remover.onOpenChange}
        title={`Delete ${remover.item?.number ?? 'this order'}?`}
        description="A paid order also disappears from the revenue. To undo a sale, set it to Refunded instead."
        confirmLabel="Delete order"
        onConfirm={async () => {
          if (!remover.item) return;
          await ordersApi.remove(remover.item.id);
          toast.success('Order deleted');
          reload();
        }}
      />
    </>
  );
}
