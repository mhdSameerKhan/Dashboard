import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  Handshake,
  LayoutDashboard,
  Settings,
  Users,
  UsersRound,
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { ROUTES, STORAGE_KEYS } from '@/config/constants';
import { type Permission } from '@/config/permissions';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';

// ─── Navigation Items ─────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  permission?: Permission; // If set, only shown when user has this permission
}

const mainNavItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.DASHBOARD, permission: 'dashboard:view' },
  { label: 'Customers', icon: Users, path: ROUTES.CONTACTS, permission: 'contacts:view' },
  { label: 'Companies', icon: Building2, path: ROUTES.COMPANIES, permission: 'companies:view' },
  { label: 'Deals', icon: Handshake, path: ROUTES.DEALS, permission: 'deals:view' },
  { label: 'Tasks', icon: CircleCheckBig, path: ROUTES.TASKS, permission: 'tasks:view' },
];

const bottomNavItems: NavItem[] = [
  { label: 'Analytics', icon: BarChart3, path: '/analytics', permission: 'analytics:view' },
  { label: 'Users', icon: UsersRound, path: '/users', permission: 'users:view' },
  { label: 'Settings', icon: Settings, path: ROUTES.SETTINGS, permission: 'settings:view' },
];

// ─── Component ────────────────────────────────────────────────────────────────

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();
  const { can, roleLabel } = usePermissions();
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true';
  });

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(next));
  };

  const isActive = (path: string) => location.pathname === path;

  // Filter nav items based on user permissions
  const filterByPermission = (items: NavItem[]) =>
    items.filter((item) => !item.permission || can(item.permission));

  const visibleMainItems = filterByPermission(mainNavItems);
  const visibleBottomItems = filterByPermission(bottomNavItems);

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.path);

    const linkContent = (
      <Link
        to={item.path}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
          'hover:bg-accent hover:text-accent-foreground',
          active
            ? 'bg-primary/10 text-primary dark:bg-primary/20'
            : 'text-muted-foreground',
          collapsed && 'justify-center px-2'
        )}
      >
        <Icon className={cn('h-5 w-5 shrink-0', active && 'text-primary')} />
        {!collapsed && <span>{item.label}</span>}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip key={item.path}>
          <TooltipTrigger render={linkContent} />
          <TooltipContent side="right" sideOffset={8}>
            {item.label}
          </TooltipContent>
        </Tooltip>
      );
    }

    return <div key={item.path}>{linkContent}</div>;
  };

  const fullName = user ? `${user.firstName} ${user.lastName}` : 'User';

  return (
    <TooltipProvider delay={0}>
      <aside
        className={cn(
          'flex h-screen flex-col border-r border-border bg-card transition-all duration-300',
          collapsed ? 'w-[68px]' : 'w-64'
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            'flex h-16 items-center border-b border-border px-4',
            collapsed ? 'justify-center' : 'gap-3'
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            C
          </div>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight">CRM</span>
          )}
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {visibleMainItems.map(renderNavItem)}
        </nav>

        <Separator />

        {/* Bottom Navigation */}
        {visibleBottomItems.length > 0 && (
          <>
            <nav className="space-y-1 p-3">
              {visibleBottomItems.map(renderNavItem)}
            </nav>
            <Separator />
          </>
        )}

        {/* User Section */}
        <div
          className={cn(
            'flex items-center border-t border-border p-3',
            collapsed ? 'justify-center' : 'gap-3'
          )}
        >
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
              {getInitials(fullName)}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 truncate">
              <p className="truncate text-sm font-medium">{fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {roleLabel}
              </p>
            </div>
          )}
        </div>

        {/* Collapse Toggle */}
        <div className="border-t border-border p-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCollapsed}
            className={cn('w-full', collapsed && 'px-2')}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 mr-2" />
                Collapse
              </>
            )}
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
