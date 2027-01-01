import { Outlet } from 'react-router';
import type { Permission } from '@/config/permissions';
import { usePermissions } from '@/hooks/usePermissions';
import Unauthorized from '@/pages/Unauthorized';

/** Shows the pages below it only to people with the permission. */
export function PermissionRoute({ permission }: { permission: Permission }) {
  const { can } = usePermissions();
  return can(permission) ? <Outlet /> : <Unauthorized />;
}
