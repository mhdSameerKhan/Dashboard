import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/config/constants';
import { usePageTitle } from '@/hooks/usePageTitle';

interface MessagePageProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** A page that only says one thing and leads back to the dashboard. */
export function MessagePage({ icon: Icon, title, description }: MessagePageProps) {
  usePageTitle(title);

  return (
    <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
      <div className="bg-muted flex size-12 items-center justify-center rounded-full">
        <Icon className="text-muted-foreground size-6" />
      </div>
      <div>
        <h1 className="font-heading text-xl font-semibold">{title}</h1>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">{description}</p>
      </div>
      <Link to={ROUTES.DASHBOARD} className={buttonVariants()}>
        Go to the dashboard
      </Link>
    </div>
  );
}
