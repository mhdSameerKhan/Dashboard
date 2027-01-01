import type { ComponentProps, ReactNode } from 'react';
import { Field } from '@base-ui/react/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
  className?: string;
  /** Returns what is wrong with the value, or null. */
  validate?: (value: unknown, values: Record<string, unknown>) => string | null;
}

/** The label, the hint and the error around a control. */
export function FormField({
  name,
  label,
  hint,
  className,
  validate,
  children,
}: FieldProps & { children: ReactNode }) {
  return (
    <Field.Root
      name={name}
      validate={validate}
      className={cn('grid content-start gap-2', className)}
    >
      <Field.Label render={<Label />}>{label}</Field.Label>
      {children}
      {hint && (
        <Field.Description className="text-muted-foreground text-xs">{hint}</Field.Description>
      )}
      <Field.Error className="text-destructive text-xs" />
    </Field.Root>
  );
}

export function TextField({
  name,
  label,
  hint,
  className,
  validate,
  ...input
}: FieldProps & Omit<ComponentProps<'input'>, keyof FieldProps>) {
  return (
    <FormField {...{ name, label, hint, className, validate }}>
      <Input {...input} />
    </FormField>
  );
}

export function TextareaField({
  name,
  label,
  hint,
  className,
  validate,
  ...textarea
}: FieldProps & Omit<ComponentProps<'textarea'>, keyof FieldProps>) {
  return (
    <FormField {...{ name, label, hint, className, validate }}>
      <Field.Control render={<Textarea {...textarea} />} />
    </FormField>
  );
}

interface SelectFieldProps extends FieldProps {
  options: { value: string; label: string }[];
  defaultValue: string;
}

export function SelectField({ options, defaultValue, ...field }: SelectFieldProps) {
  return (
    <FormField {...field}>
      <Select items={options} defaultValue={defaultValue}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}

/** A new password and the field that repeats it. */
export function NewPasswordFields({ label = 'New password' }: { label?: string }) {
  return (
    <>
      <TextField
        name="password"
        label={label}
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
        hint="At least 8 characters."
      />
      <TextField
        name="confirmPassword"
        label="Repeat the password"
        type="password"
        autoComplete="new-password"
        required
        validate={(value, values) =>
          value === values.password ? null : 'The passwords are not the same.'
        }
      />
    </>
  );
}
