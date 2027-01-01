import {
  ChartColumn,
  CircleCheckBig,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ROUTES } from './constants';
import type { Permission } from './permissions';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  /** People without this permission do not see the page in the menu and cannot open it. */
  permission: Permission;
}

export const NAVIGATION: { label: string; items: NavItem[] }[] = [
  {
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        path: ROUTES.DASHBOARD,
        icon: LayoutDashboard,
        permission: 'dashboard:view',
      },
      {
        label: 'Analytics',
        path: ROUTES.ANALYTICS,
        icon: ChartColumn,
        permission: 'analytics:view',
      },
    ],
  },
  {
    label: 'Manage',
    items: [
      { label: 'Customers', path: ROUTES.CUSTOMERS, icon: Users, permission: 'customers:view' },
      { label: 'Orders', path: ROUTES.ORDERS, icon: ShoppingBag, permission: 'orders:view' },
      { label: 'Tasks', path: ROUTES.TASKS, icon: CircleCheckBig, permission: 'tasks:view' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Users', path: ROUTES.USERS, icon: UserCog, permission: 'users:view' },
      { label: 'Settings', path: ROUTES.SETTINGS, icon: Settings, permission: 'settings:view' },
    ],
  },
];

/** True for the page itself and for the pages below it, such as a customer's profile. */
export function isActivePath(path: string, pathname: string): boolean {
  return path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`);
}
