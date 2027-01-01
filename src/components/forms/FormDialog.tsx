import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AppForm } from './AppForm';

interface FormDialogProps<Values> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  /** The dialog closes when this is done and stays open when it fails. */
  onSubmit: (values: Values) => Promise<void>;
  children: ReactNode;
}

export function FormDialog<Values>({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  onSubmit,
  children,
}: FormDialogProps<Values>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <AppForm<Values>
          submitLabel={submitLabel}
          onSubmit={async (values) => {
            await onSubmit(values);
            onOpenChange(false);
          }}
          renderFooter={(submit) => (
            <DialogFooter className="mt-1">
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              {submit}
            </DialogFooter>
          )}
        >
          {children}
        </AppForm>
      </DialogContent>
    </Dialog>
  );
}
