import { useState } from 'react';
import { ordersApi } from '@/api';
import { stateLabel } from '@/components/shared/StatusBadge';
import { CURRENCY } from '@/config/constants';
import { toast } from '@/lib/toast';
import type { Order, OrderStatus } from '@/types';
import { CustomerPicker, type CustomerOption } from './CustomerPicker';
import { FormField, SelectField, TextField } from './fields';
import { FormDialog } from './FormDialog';

export const ORDER_STATUS_OPTIONS = (['paid', 'pending', 'refunded'] satisfies OrderStatus[]).map(
  (value) => ({ value, label: stateLabel(value) })
);

interface OrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Leave it out to add a new order. */
  item?: Order;
  onSaved: () => void;
}

interface Values {
  item: string;
  amount: string;
  status: OrderStatus;
}

function OrderCustomerField({
  initial,
  onChange,
}: {
  initial: CustomerOption | null;
  onChange: (customer: CustomerOption | null) => void;
}) {
  const [customer, setCustomer] = useState(initial);

  return (
    <FormField name="customerId" label="Customer">
      <CustomerPicker
        value={customer}
        onChange={(next) => {
          setCustomer(next);
          onChange(next);
        }}
      />
    </FormField>
  );
}

export function OrderDialog({ open, onOpenChange, item, onSaved }: OrderDialogProps) {
  const [chosen, setChosen] = useState<CustomerOption | null>(null);
  const customer = chosen ?? item?.customer;

  const save = async (values: Values) => {
    const input = {
      item: values.item,
      amount: Number(values.amount),
      status: values.status,
      customerId: customer?.id ?? '',
    };
    if (item) await ordersApi.update(item.id, input);
    else await ordersApi.create(input);
    toast.success(item ? 'Order saved' : 'Order added');
    onSaved();
  };

  return (
    <FormDialog<Values>
      open={open}
      onOpenChange={(next) => {
        if (!next) setChosen(null);
        onOpenChange(next);
      }}
      title={item ? `Edit ${item.number}` : 'Add an order'}
      description="Only paid orders count as revenue."
      submitLabel={item ? 'Save' : 'Add order'}
      onSubmit={save}
    >
      <OrderCustomerField initial={item?.customer ?? null} onChange={setChosen} />
      <TextField
        name="item"
        label="Product or service"
        defaultValue={item?.item}
        maxLength={120}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          name="amount"
          label={`Amount (${CURRENCY})`}
          type="number"
          inputMode="decimal"
          min="0.01"
          max="1000000"
          step="0.01"
          defaultValue={item?.amount}
          required
        />
        <SelectField
          name="status"
          label="Status"
          options={ORDER_STATUS_OPTIONS}
          defaultValue={item?.status ?? 'pending'}
        />
      </div>
    </FormDialog>
  );
}
