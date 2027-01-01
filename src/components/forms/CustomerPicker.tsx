import { useEffect, useRef, useState } from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { Check, ChevronDown } from 'lucide-react';
import { customersApi } from '@/api';
import { Input } from '@/components/ui/input';
import { fullName } from '@/lib/utils';

export interface CustomerOption {
  id: string;
  name: string;
  company?: string;
}

interface CustomerPickerProps {
  value: CustomerOption | null;
  onChange: (customer: CustomerOption | null) => void;
}

/** Finds a customer by typing. The search runs on the server, so it works with any number. */
export function CustomerPicker({ value, onChange }: CustomerPickerProps) {
  const [results, setResults] = useState<CustomerOption[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const lastSearch = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const find = async (search: string) => {
    const id = ++lastSearch.current;
    setStatus('loading');
    try {
      const page = await customersApi.list({ search, limit: 8 });
      if (id !== lastSearch.current) return; // a newer search is on its way
      setResults(
        page.data.map((customer) => ({
          id: customer.id,
          name: fullName(customer),
          company: customer.company,
        }))
      );
      setStatus('ready');
    } catch {
      if (id === lastSearch.current) setStatus('failed');
    }
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // The chosen customer stays in the list, so the field can always show the name.
  const items = value && !results.some(({ id }) => id === value.id) ? [...results, value] : results;

  return (
    <Combobox.Root
      items={items}
      filter={null}
      value={value}
      onValueChange={onChange}
      itemToStringLabel={(customer: CustomerOption) => customer.name}
      itemToStringValue={(customer: CustomerOption) => customer.id}
      isItemEqualToValue={(a: CustomerOption, b: CustomerOption) => a.id === b.id}
      onOpenChange={(open) => {
        if (open) void find('');
      }}
      onInputValueChange={(text, { reason }) => {
        if (reason === 'item-press') return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => void find(text), 200);
      }}
      required
    >
      <div className="relative">
        <Combobox.Input
          placeholder="Search by name, company or email"
          render={<Input className="pr-8" />}
        />
        <Combobox.Trigger
          aria-label="Show customers"
          className="text-muted-foreground absolute inset-y-0 right-0 flex w-8 items-center justify-center"
        >
          <ChevronDown className="size-4" />
        </Combobox.Trigger>
      </div>

      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="isolate z-50 outline-none">
          <Combobox.Popup className="bg-popover text-popover-foreground ring-foreground/10 max-h-(--available-height) w-(--anchor-width) overflow-y-auto rounded-lg p-1 text-sm shadow-md ring-1">
            <Combobox.Status className="empty:hidden">
              {status === 'loading' && items.length === 0 && (
                <span className="text-muted-foreground block px-2 py-1.5">Searching…</span>
              )}
              {status === 'failed' && (
                <span className="text-muted-foreground block px-2 py-1.5">
                  The customers could not be loaded.
                </span>
              )}
            </Combobox.Status>
            <Combobox.Empty className="empty:hidden">
              {status === 'ready' && (
                <span className="text-muted-foreground block px-2 py-1.5">No customer found.</span>
              )}
            </Combobox.Empty>
            <Combobox.List>
              {(customer: CustomerOption) => (
                <Combobox.Item
                  key={customer.id}
                  value={customer}
                  className="data-highlighted:bg-accent flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 outline-none select-none"
                >
                  <span className="min-w-0 flex-1 truncate">
                    {customer.name}
                    {customer.company && (
                      <span className="text-muted-foreground"> · {customer.company}</span>
                    )}
                  </span>
                  <Combobox.ItemIndicator>
                    <Check className="size-4" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
