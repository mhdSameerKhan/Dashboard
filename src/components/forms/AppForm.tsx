import { useState, type ReactNode } from 'react';
import { Form } from '@base-ui/react/form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getErrorMessage, getFieldErrors, type FieldErrors } from '@/lib/errors';
import { cn } from '@/lib/utils';

interface AppFormProps<Values> {
  /** Gets the values of all fields by their names. What it throws is shown in the form. */
  onSubmit: (values: Values) => Promise<void>;
  submitLabel: string;
  children: ReactNode;
  className?: string;
  /** Wraps the submit button, for example in the footer of a dialog. */
  renderFooter?: (submit: ReactNode) => ReactNode;
}

/**
 * A form that checks its fields, shows a spinner while it is sent, and puts the server's answer
 * next to the field it is about.
 */
export function AppForm<Values>({
  onSubmit,
  submitLabel,
  children,
  className,
  renderFooter = (submit) => submit,
}: AppFormProps<Values>) {
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const submit = async (values: Values) => {
    setIsBusy(true);
    setMessage('');
    setErrors({});
    try {
      await onSubmit(values);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) setMessage(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Form
      errors={errors}
      onFormSubmit={(values) => void submit(values as Values)}
      className={cn('grid gap-4', className)}
    >
      {message && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
          {message}
        </p>
      )}
      {children}
      {renderFooter(
        <Button type="submit" disabled={isBusy}>
          {isBusy && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      )}
    </Form>
  );
}
