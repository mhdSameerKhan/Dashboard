import { useMemo } from 'react';
import { useAuth } from './useAuth';
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  getRoleLabel,
  getRolePermissions,
  type Permission,
  type UserRole,
} from '@/config/permissions';

// ─── usePermissions Hook ──────────────────────────────────────────────────────
// Wraps permission utility functions with the current user's role.
//
// Usage:
//   const { can, canAny, canAll, role, roleLabel } = usePermissions();
//   if (can('contacts:delete')) { /* show delete button */ }

export function usePermissions() {
  const { user } = useAuth();
  const role = (user?.role ?? 'sales_agent') as UserRole;

  return useMemo(() => {
    /** Check if current user has a specific permission. */
    const can = (permission: Permission): boolean => {
      return hasPermission(role, permission);
    };

    /** Check if current user has at least one of the given permissions. */
    const canAny = (permissions: Permission[]): boolean => {
      return hasAnyPermission(role, permissions);
    };

    /** Check if current user has all of the given permissions. */
    const canAll = (permissions: Permission[]): boolean => {
      return hasAllPermissions(role, permissions);
    };

    return {
      /** The user's role string. */
      role,
      /** Human-readable role label (e.g. "Sales Manager"). */
      roleLabel: getRoleLabel(role),
      /** All permissions for the current role. */
      permissions: getRolePermissions(role),
      can,
      canAny,
      canAll,
    };
  }, [role]);
}
