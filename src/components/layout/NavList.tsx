import { Link, useLocation } from 'react-router';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { isActivePath, NAVIGATION } from '@/config/navigation';
import { usePermissions } from '@/hooks/usePermissions';
import { cn } from '@/lib/utils';

interface NavListProps {
  /** Shows the icons only. The names move into tooltips. */
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

/** The menu, used by the sidebar and by the drawer on phones. */
export function NavList({ isCollapsed = false, onNavigate }: NavListProps) {
  const { pathname } = useLocation();
  const { can } = usePermissions();

  return (
    <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto p-3">
      {NAVIGATION.map((group) => {
        const items = group.items.filter((item) => can(item.permission));
        if (items.length === 0) return null;

        return (
          <div key={group.label}>
            <p
              className={cn(
                'text-muted-foreground mb-1.5 px-2.5 text-xs font-medium',
                isCollapsed && 'sr-only'
              )}
            >
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {items.map(({ label, path, icon: Icon }) => {
                const isActive = isActivePath(path, pathname);
                const link = (
                  <Link
                    to={path}
                    onClick={onNavigate}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'focus-visible:ring-ring/50 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      isCollapsed && 'justify-center px-0'
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                    <span className={cn(isCollapsed && 'sr-only')}>{label}</span>
                  </Link>
                );

                return (
                  <li key={path}>
                    {isCollapsed ? (
                      <Tooltip>
                        <TooltipTrigger render={link} />
                        <TooltipContent side="right" sideOffset={8}>
                          {label}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
