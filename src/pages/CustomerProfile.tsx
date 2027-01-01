import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Mail,
  MessageSquare,
  Pencil,
  Phone,
  ShoppingBag,
  StickyNote,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Link, useParams } from 'react-router';
import { customersApi } from '@/api';
import { AppForm } from '@/components/forms/AppForm';
import { CustomerDialog } from '@/components/forms/CustomerDialog';
import { SelectField, TextareaField } from '@/components/forms/fields';
import { ErrorFallback } from '@/components/shared/ErrorFallback';
import { EmptyState } from '@/components/shared/EmptyState';
import { OrderLines } from '@/components/shared/OrderLines';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/config/constants';
import { useApi } from '@/hooks/useApi';
import { useDialog } from '@/hooks/useDialog';
import { usePermissions } from '@/hooks/usePermissions';
import { formatDate, formatDayAndTime, formatWholeCurrency } from '@/lib/format';
import { toast } from '@/lib/toast';
import { fullName } from '@/lib/utils';
import type { Customer, Note, NoteInput, NoteType } from '@/types';

const NOTE_TYPES: Record<NoteType, { label: string; icon: LucideIcon }> = {
  note: { label: 'Note', icon: StickyNote },
  call: { label: 'Call', icon: Phone },
  email: { label: 'Email', icon: Mail },
  meeting: { label: 'Meeting', icon: Users },
};
const NOTE_OPTIONS = Object.entries(NOTE_TYPES).map(([value, { label }]) => ({ value, label }));

function NoteForm({ customerId, onAdded }: { customerId: string; onAdded: () => void }) {
  // A new key gives an empty form after each note.
  const [count, setCount] = useState(0);

  return (
    <AppForm<NoteInput>
      key={count}
      submitLabel="Add to timeline"
      onSubmit={async (values) => {
        await customersApi.addNote(customerId, values);
        toast.success('Added to the timeline');
        setCount((current) => current + 1);
        onAdded();
      }}
      renderFooter={(submit) => <div>{submit}</div>}
      className="border-b pb-6"
    >
      <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
        <SelectField name="type" label="Type" options={NOTE_OPTIONS} defaultValue="note" />
        <TextareaField
          name="text"
          label="What happened?"
          maxLength={1000}
          required
          className="min-w-0"
        />
      </div>
    </AppForm>
  );
}

function Timeline({ notes }: { notes: Note[] }) {
  if (notes.length === 0) return <EmptyState icon={MessageSquare} title="Nothing here yet" />;

  return (
    <ol className="before:bg-border relative space-y-6 before:absolute before:top-4 before:bottom-4 before:left-4 before:w-px">
      {notes.map(({ id, type, text, author, createdAt }) => {
        const { label, icon: Icon } = NOTE_TYPES[type];
        return (
          <li key={id} className="relative flex gap-4">
            <span className="bg-card flex size-8 shrink-0 items-center justify-center rounded-full border">
              <Icon aria-hidden="true" className="text-muted-foreground size-3.5" />
            </span>
            <div className="min-w-0 pt-1 text-sm">
              <p className="text-muted-foreground text-xs">
                <span className="text-foreground font-medium">{label}</span> · {author} ·{' '}
                {formatDayAndTime(createdAt)}
              </p>
              <p className="mt-1 break-words whitespace-pre-line">{text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Details({ customer }: { customer: Customer }) {
  const rows: { icon: LucideIcon; label: string; value: React.ReactNode }[] = [
    {
      icon: Mail,
      label: 'Email',
      value: (
        <a
          href={`mailto:${customer.email}`}
          className="break-all underline-offset-4 hover:underline"
        >
          {customer.email}
        </a>
      ),
    },
    {
      icon: Phone,
      label: 'Phone',
      value: customer.phone && (
        <a
          href={`tel:${customer.phone.replace(/[^+\d]/g, '')}`}
          className="underline-offset-4 hover:underline"
        >
          {customer.phone}
        </a>
      ),
    },
    { icon: Building2, label: 'Company', value: customer.company },
    { icon: CalendarDays, label: 'Customer since', value: formatDate(customer.createdAt) },
  ];

  return (
    <Card>
      <CardHeader title="Details" />
      <CardContent>
        <dl className="space-y-4 text-sm">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="relative pl-7">
              <dt className="text-muted-foreground text-xs">
                <Icon aria-hidden="true" className="absolute top-0.5 left-0 size-4" />
                {label}
              </dt>
              <dd className="mt-0.5">{value || 'Not given'}</dd>
            </div>
          ))}
        </dl>
        {customer.tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5 border-t pt-5">
            {customer.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function CustomerProfile() {
  const { id = '' } = useParams();
  const { can } = usePermissions();
  const { data, error, reload } = useApi(id, () => customersApi.profile(id));
  const editor = useDialog<Customer>();
  const name = data ? fullName(data.customer) : 'Customer';

  const back = (
    <Link
      to={ROUTES.CUSTOMERS}
      className={buttonVariants({ variant: 'ghost', size: 'sm', className: '-ml-2.5' })}
    >
      <ArrowLeft /> Customers
    </Link>
  );

  if (error) {
    return (
      <>
        {back}
        <PageHeader title="Customer" />
        <Card>
          <ErrorFallback message={error} onRetry={reload} />
        </Card>
      </>
    );
  }

  const revenue = (data?.orders ?? [])
    .filter((order) => order.status === 'paid')
    .reduce((total, order) => total + order.amount, 0);

  return (
    <>
      {back}
      <div className="flex items-center gap-4">
        <UserAvatar name={name} className="size-12 [&>*]:text-base" />
        <div className="min-w-0 flex-1">
          <PageHeader title={name}>
            {data && <StatusBadge state={data.customer.status} />}
            {data && can('customers:edit') && (
              <Button variant="outline" onClick={() => editor.show(data.customer)}>
                <Pencil /> Edit
              </Button>
            )}
          </PageHeader>
        </div>
      </div>

      {!data ? (
        <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[22rem_1fr]">
          <div className="grid gap-4">
            <Details customer={data.customer} />
            <Card>
              <CardHeader
                title="Orders"
                description={
                  data.orders.length > 0 ? `${formatWholeCurrency(revenue)} paid so far` : undefined
                }
              />
              <CardContent>
                {data.orders.length === 0 ? (
                  <EmptyState icon={ShoppingBag} title="No orders yet" />
                ) : (
                  <div
                    className="max-h-96 overflow-y-auto"
                    tabIndex={0}
                    role="region"
                    aria-label="Orders"
                  >
                    <OrderLines orders={data.orders} />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader title="Timeline" description="Calls, emails, meetings and notes" />
            <CardContent className="space-y-6">
              {can('customers:edit') && <NoteForm customerId={id} onAdded={reload} />}
              <Timeline notes={data.notes} />
            </CardContent>
          </Card>
        </div>
      )}

      <CustomerDialog {...editor} onSaved={reload} />
    </>
  );
}
