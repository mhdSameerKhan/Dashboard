import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/** Each state has its own word, so the colour of the dot is never the only difference. */
const STATES = {
  // Customers and users
  active: { label: 'Active', dot: 'bg-success' },
  lead: { label: 'Lead', dot: 'bg-primary' },
  inactive: { label: 'Inactive', dot: 'bg-muted-foreground' },
  churned: { label: 'Churned', dot: 'bg-destructive' },
  // Orders
  paid: { label: 'Paid', dot: 'bg-success' },
  pending: { label: 'Pending', dot: 'bg-warning' },
  refunded: { label: 'Refunded', dot: 'bg-destructive' },
  // Tasks
  todo: { label: 'To do', dot: 'bg-muted-foreground' },
  in_progress: { label: 'In progress', dot: 'bg-primary' },
  completed: { label: 'Completed', dot: 'bg-success' },
  // Priorities
  low: { label: 'Low', dot: 'bg-muted-foreground' },
  medium: { label: 'Medium', dot: 'bg-warning' },
  high: { label: 'High', dot: 'bg-destructive' },
} as const;

export type State = keyof typeof STATES;

export const stateLabel = (state: State) => STATES[state].label;

export function StatusBadge({ state }: { state: State }) {
  const { label, dot } = STATES[state];

  return (
    <Badge variant="outline" className="gap-1.5 font-normal">
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', dot)} />
      {label}
    </Badge>
  );
}
