import { useEffect, useEffectEvent, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { useListParams } from '@/hooks/useListParams';

export interface Filter {
  /** The name in the address and in the request. */
  name: string;
  /** What is shown while nothing is chosen, for example "All statuses". */
  allLabel: string;
  options: { value: string; label: string }[];
}

interface ListToolbarProps {
  list: ReturnType<typeof useListParams>;
  searchLabel: string;
  filters?: Filter[];
}

const ALL = 'all';

/** The search field and the filters above a list. */
export function ListToolbar({ list, searchLabel, filters = [] }: ListToolbarProps) {
  const saved = list.getParam('search');
  const [search, setSearch] = useState(saved);
  const [lastSaved, setLastSaved] = useState(saved);

  // The address can change on its own, through the back button or "Clear".
  if (saved !== lastSaved) {
    setLastSaved(saved);
    if (saved !== search.trim()) setSearch(saved);
  }

  const apply = useEffectEvent((text: string) => {
    if (text !== saved) list.setParam('search', text);
  });

  // Waits until the person stops typing before it asks the server.
  useEffect(() => {
    const timer = setTimeout(() => apply(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b p-3">
      <div className="relative w-full sm:w-64">
        <Search className="text-muted-foreground pointer-events-none absolute top-2 left-2.5 size-4" />
        <Input
          type="search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-8 [&::-webkit-search-cancel-button]:hidden"
        />
      </div>

      {filters.map(({ name, allLabel, options }) => {
        const items = [{ value: ALL, label: allLabel }, ...options];
        return (
          <Select
            key={name}
            items={items}
            value={list.getParam(name) || ALL}
            onValueChange={(value) => list.setParam(name, value === ALL ? '' : String(value))}
          >
            <SelectTrigger aria-label={allLabel}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} align="start">
              {items.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      })}

      {list.hasFilters && (
        <Button variant="ghost" onClick={list.clear}>
          <X /> Clear
        </Button>
      )}
    </div>
  );
}
