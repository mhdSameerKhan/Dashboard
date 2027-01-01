import { usersApi } from '@/api';
import { IS_DEMO } from '@/config/constants';
import { ROLE_LABELS, USER_ROLES } from '@/config/permissions';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/lib/toast';
import { fullName } from '@/lib/utils';
import type { User, UserInput } from '@/types';
import { SelectField, TextField } from './fields';
import { FormDialog } from './FormDialog';

export const ROLE_OPTIONS = Object.values(USER_ROLES).map((value) => ({
  value,
  label: ROLE_LABELS[value],
}));

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Leave it out to add a new user. */
  item?: User;
  onSaved: () => void;
}

const PasswordField = ({ label, hint }: { label: string; hint: string }) => (
  <TextField
    name="password"
    label={label}
    type="password"
    autoComplete="new-password"
    minLength={8}
    maxLength={128}
    required
    hint={hint}
  />
);

export function UserDialog({ open, onOpenChange, item, onSaved }: UserDialogProps) {
  const { user: me, setUser } = useAuth();
  const isMe = item?.id === me?.id;

  const save = async (values: UserInput) => {
    if (item) await usersApi.update(item.id, values);
    else await usersApi.create(values);
    if (me && isMe) setUser({ ...me, ...values });
    toast.success(item ? 'User saved' : 'User added');
    onSaved();
  };

  return (
    <FormDialog<UserInput>
      open={open}
      onOpenChange={onOpenChange}
      title={item ? 'Edit user' : 'Add a user'}
      description="The role decides which pages and buttons someone gets."
      submitLabel={item ? 'Save' : 'Add user'}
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
      {/* Nobody can take away their own admin role, so there is always at least one admin. */}
      {!isMe && (
        <SelectField
          name="role"
          label="Role"
          options={ROLE_OPTIONS}
          defaultValue={item?.role ?? USER_ROLES.MEMBER}
        />
      )}
      {!item && !IS_DEMO && (
        <PasswordField
          label="First password"
          hint="At least 8 characters. They can change it in the settings."
        />
      )}
    </FormDialog>
  );
}

export function UserPasswordDialog({ open, onOpenChange, item }: Omit<UserDialogProps, 'onSaved'>) {
  return (
    <FormDialog<{ password: string }>
      open={open}
      onOpenChange={onOpenChange}
      title="Set a new password"
      description={`${item ? fullName(item) : 'This user'} will be signed out everywhere.`}
      submitLabel="Set password"
      onSubmit={async ({ password }) => {
        if (!item) return;
        await usersApi.setPassword(item.id, password);
        toast.success('Password changed');
      }}
    >
      <PasswordField label="New password" hint="At least 8 characters." />
    </FormDialog>
  );
}
