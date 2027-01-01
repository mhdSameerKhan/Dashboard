import { customersApi } from '@/api';
import { stateLabel } from '@/components/shared/StatusBadge';
import { toast } from '@/lib/toast';
import type { Customer, CustomerInput, CustomerStatus } from '@/types';
import { SelectField, TextField } from './fields';
import { FormDialog } from './FormDialog';

export const CUSTOMER_STATUS_OPTIONS = (
  ['active', 'lead', 'inactive', 'churned'] satisfies CustomerStatus[]
).map((value) => ({ value, label: stateLabel(value) }));

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Leave it out to add a new customer. */
  item?: Customer;
  onSaved: () => void;
}

type Values = Omit<CustomerInput, 'tags'> & { tags: string };

export function CustomerDialog({ open, onOpenChange, item, onSaved }: CustomerDialogProps) {
  const save = async ({ tags, ...values }: Values) => {
    const input: CustomerInput = {
      ...values,
      tags: [...new Set(tags.split(',').map((tag) => tag.trim()))].filter(Boolean),
    };
    if (item) await customersApi.update(item.id, input);
    else await customersApi.create(input);
    toast.success(item ? 'Customer saved' : 'Customer added');
    onSaved();
  };

  return (
    <FormDialog<Values>
      open={open}
      onOpenChange={onOpenChange}
      title={item ? 'Edit customer' : 'Add a customer'}
      description={
        item ? 'Changes show up everywhere at once.' : 'You can change all of this later.'
      }
      submitLabel={item ? 'Save' : 'Add customer'}
      onSubmit={save}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          name="firstName"
          label="First name"
          defaultValue={item?.firstName}
          maxLength={50}
          required
        />
        <TextField
          name="lastName"
          label="Last name"
          defaultValue={item?.lastName}
          maxLength={50}
          required
        />
      </div>
      <TextField name="email" label="Email" type="email" defaultValue={item?.email} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="company" label="Company" defaultValue={item?.company} maxLength={100} />
        <TextField
          name="phone"
          label="Phone"
          type="tel"
          defaultValue={item?.phone}
          maxLength={40}
        />
      </div>
      <SelectField
        name="status"
        label="Status"
        options={CUSTOMER_STATUS_OPTIONS}
        defaultValue={item?.status ?? 'lead'}
      />
      <TextField
        name="tags"
        label="Tags"
        hint="Separate them with commas."
        defaultValue={item?.tags.join(', ')}
      />
    </FormDialog>
  );
}
