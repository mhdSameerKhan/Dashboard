import { Bell } from 'lucide-react';
import { reportsApi } from '@/api';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { useApi } from '@/hooks/useApi';
import { formatTimeAgo } from '@/lib/format';

/** Only mounted while the menu is open, so it always loads the latest entries. */
function ActivityList() {
  const { data, error } = useApi('activity', reportsApi.activity);

  if (error) return <p className="text-muted-foreground p-4">{error}</p>;
  if (!data) {
    return (
      <div className="space-y-4 p-4">
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-8" />
        ))}
      </div>
    );
  }
  if (data.activity.length === 0) {
    return <p className="text-muted-foreground p-4">Nothing has happened yet.</p>;
  }

  return (
    <ul className="divide-y">
      {data.activity.map(({ id, actor, message, target, createdAt }) => (
        <li key={id} className="px-4 py-2.5">
          <p className="text-muted-foreground">
            <span className="text-foreground font-medium">{actor}</span> {message}{' '}
            <span className="text-foreground">{target}</span>
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">{formatTimeAgo(createdAt)}</p>
        </li>
      ))}
    </ul>
  );
}

export function ActivityMenu() {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Recent activity"
        render={<Button variant="ghost" size="icon-lg" />}
      >
        <Bell />
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle className="border-b px-4 py-3 font-medium">Recent activity</PopoverTitle>
        <ActivityList />
      </PopoverContent>
    </Popover>
  );
}
