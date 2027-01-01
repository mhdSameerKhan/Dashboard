import { getRoleLabel, hasPermission, type Permission } from '@/config/permissions';
import { useAuth } from './useAuth';

/**
 * What the signed-in person may do:
 *
 *   const { can } = usePermissions();
 *   if (can('customers:delete')) { ... }
 *
 * This only decides what the screen shows. The server checks every request again.
 */
export function usePermissions() {
  const { user } = useAuth();

  return {
    roleLabel: user ? getRoleLabel(user.role) : '',
    can: (permission: Permission) => !!user && hasPermission(user.role, permission),
  };
}
