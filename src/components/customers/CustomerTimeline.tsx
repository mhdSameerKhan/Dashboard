import { Mail, PhoneCall, Calendar, StickyNote, Activity as ActivityIcon } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import type { CustomerActivity, ActivityType } from '@/types/customer.types';

interface CustomerTimelineProps {
  activities: CustomerActivity[];
}

const activityConfig: Record<ActivityType, { icon: React.ElementType; color: string; bgColor: string }> = {
  email_sent: { icon: Mail, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  email_received: { icon: Mail, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10' },
  call: { icon: PhoneCall, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  meeting: { icon: Calendar, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
  note: { icon: StickyNote, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
  status_change: { icon: ActivityIcon, color: 'text-rose-500', bgColor: 'bg-rose-500/10' },
};

export function CustomerTimeline({ activities }: CustomerTimelineProps) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        No recent activity.
      </div>
    );
  }

  return (
    <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
      {activities.map((activity, index) => {
        const config = activityConfig[activity.type] || activityConfig.note;
        const Icon = config.icon;

        return (
          <div key={activity.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            {/* Icon */}
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border border-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${config.bgColor}`}>
              <Icon className={`w-4 h-4 ${config.color}`} />
            </div>

            {/* Content Box */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-sm">{activity.title}</span>
                <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                  {new Date(activity.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {activity.description}
              </p>
              
              <div className="flex items-center gap-2 mt-auto">
                <Avatar className="h-5 w-5">
                  <AvatarFallback className="text-[10px] bg-muted">
                    {getInitials(activity.createdBy.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-medium text-muted-foreground">
                  {activity.createdBy.name}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
