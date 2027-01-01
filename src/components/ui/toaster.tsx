import type { ReactNode } from 'react';
import { Toast } from '@base-ui/react/toast';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { toastManager } from '@/lib/toast';
import { Button } from './button';

function ToastList() {
  const { toasts } = Toast.useToastManager();

  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection={['right', 'down']}
      className="bg-popover text-popover-foreground ring-foreground/10 pointer-events-auto w-full rounded-lg text-sm shadow-lg ring-1 transition-all duration-200 data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0"
    >
      <Toast.Content className="flex items-center gap-2.5 py-2 pr-2 pl-3.5">
        {toast.type === 'error' ? (
          <CircleAlert className="text-destructive size-4 shrink-0" />
        ) : (
          <CircleCheck className="text-success size-4 shrink-0" />
        )}
        <Toast.Title className="flex-1" />
        <Toast.Close
          aria-label="Dismiss"
          render={<Button variant="ghost" size="icon-sm" className="text-muted-foreground" />}
        >
          <X />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ));
}

/** Short messages in the corner of the screen. Show one with `toast.success` from lib/toast. */
export function Toaster({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider toastManager={toastManager} timeout={4000}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col gap-2 outline-none sm:right-6 sm:bottom-6 sm:left-auto sm:w-80">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
