import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router';
import { customersApi } from '@/api';
import { CUSTOMER_STATUS_OPTIONS, CustomerDialog } from '@/components/forms/CustomerDialog';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListToolbar } from '@/components/shared/ListToolbar';
import { PageHeader } from '@/components/shared/PageHeader';
import { RowActions } from '@/components/shared/RowActions';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/config/constants';
import { useApi } from '@/hooks/useApi';
import { useDialog } from '@/hooks/useDialog';
import { useListParams } from '@/hooks/useListParams';
import { usePermissions } from '@/hooks/usePermissions';
import { formatDate } from '@/lib/format';
import { toast } from '@/lib/toast';
import { fullName } from '@/lib/utils';
import type { Customer } from '@/types';

export default function Customers() {
  const { can } = usePermissions();
  const list = useListParams();
  const { data, error, isLoading, reload } = useApi(list.key, () => customersApi.list(list.query));
  const editor = useDialog<Customer>();
  const remover = useDialog<Customer>();

  const columns: Column<Customer>[] = [
    {
      header: 'Customer',
      cell: (customer) => (
        <Link
          to={`${ROUTES.CUSTOMERS}/${customer.id}`}
          className="group focus-visible:ring-ring/50 flex items-center gap-3 rounded-md outline-none focus-visible:ring-3"
        >
          <UserAvatar name={fullName(customer)} />
          <span className="max-w-36 min-w-0 sm:max-w-none">
            <span className="block truncate font-medium underline-offset-4 group-hover:underline">
              {fullName(customer)}
            </span>
            <span className="text-muted-foreground block truncate text-xs">{customer.email}</span>
          </span>
        </Link>
      ),
    },
    {
      header: 'Company',
      className: 'hidden md:table-cell',
      cell: (customer) => customer.company || <span className="text-muted-foreground">–</span>,
    },
    { header: 'Status', cell: (customer) => <StatusBadge state={customer.status} /> },
    {
      header: 'Tags',
      className: 'hidden xl:table-cell',
      cell: (customer) => (
        <div className="flex gap-1">
          {customer.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
          {customer.tags.length > 2 && (
            <Badge variant="secondary" className="font-normal">
              +{customer.tags.length - 2}
            </Badge>
          )}
        </div>
      ),
    },
    {
      header: 'Added',
      className: 'hidden lg:table-cell text-muted-foreground',
      cell: (customer) => formatDate(customer.createdAt),
    },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'w-12 text-right',
      cell: (customer) => (
        <RowActions
          label={fullName(customer)}
          actions={[
            {
              label: 'Edit',
              icon: Pencil,
              onSelect: () => editor.show(customer),
              hidden: !can('customers:edit'),
            },
            {
              label: 'Delete',
              icon: Trash2,
              onSelect: () => remover.show(customer),
              hidden: !can('customers:delete'),
              destructive: true,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Customers" description="Everyone you work with, and where they stand.">
        {can('customers:create') && (
          <Button onClick={() => editor.show()}>
            <Plus /> Add customer
          </Button>
        )}
      </PageHeader>

      <Card>
        <ListToolbar
          list={list}
          searchLabel="Search customers"
          filters={[{ name: 'status', allLabel: 'All statuses', options: CUSTOMER_STATUS_OPTIONS }]}
        />
        <DataTable
          label="Customers"
          columns={columns}
          page={data}
          isLoading={isLoading}
          error={error}
          onRetry={reload}
          onPageChange={(page) => list.setParam('page', String(page))}
          empty={
            <EmptyState
              icon={Users}
              title={list.hasFilters ? 'No customer matches this' : 'No customers yet'}
              description={
                list.hasFilters ? 'Try another name or another status.' : 'Add the first one.'
              }
            />
          }
        />
      </Card>

      <CustomerDialog {...editor} onSaved={reload} />
      <ConfirmDialog
        open={remover.open}
        onOpenChange={remover.onOpenChange}
        title={`Delete ${remover.item ? fullName(remover.item) : 'this customer'}?`}
        description="The notes are deleted too. The orders stay, because they are part of your revenue."
        confirmLabel="Delete customer"
        onConfirm={async () => {
          if (!remover.item) return;
          await customersApi.remove(remover.item.id);
          toast.success('Customer deleted');
          reload();
        }}
      />
    </>
  );
}
