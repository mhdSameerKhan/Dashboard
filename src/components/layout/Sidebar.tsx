import { Link } from 'react-router';
import { Logo } from '@/components/shared/Logo';
import { APP_NAME, ROUTES } from '@/config/constants';
import { cn } from '@/lib/utils';
import { NavList } from './NavList';

export function Brand({ isCollapsed = false }: { isCollapsed?: boolean }) {
  return (
    <Link
      to={ROUTES.DASHBOARD}
      className="focus-visible:ring-ring/50 flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3"
    >
      <Logo className="size-8 shrink-0" />
      <span
        className={cn(
          'font-heading truncate text-base font-semibold tracking-tight',
          isCollapsed && 'sr-only'
        )}
      >
        {APP_NAME}
      </span>
    </Link>
  );
}

/** Stays on the left of large screens. Phones and tablets get the same menu in a drawer. */
export function Sidebar({ isCollapsed }: { isCollapsed: boolean }) {
  return (
    <aside
      className={cn(
        'bg-card sticky top-0 hidden h-svh shrink-0 flex-col border-r transition-[width] duration-200 lg:flex',
        isCollapsed ? 'w-16' : 'w-60'
      )}
    >
      <div
        className={cn(
          'flex h-15 shrink-0 items-center border-b px-4',
          isCollapsed && 'justify-center'
        )}
      >
        <Brand isCollapsed={isCollapsed} />
      </div>
      <NavList isCollapsed={isCollapsed} />
    </aside>
  );
}
