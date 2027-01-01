import { Navigate, Outlet } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/config/constants';
import { hasAllPermissions, type Permission, type UserRole } from '@/config/permissions';

// ─── RoleRoute ────────────────────────────────────────────────────────────────
// Permission-gated route wrapper. Used in the router to protect entire route
// branches based on the user's role permissions.
//
// Usage in AppRouter:
//   {
//     element: <RoleRoute permissions={['analytics:view']} />,
//     children: [{ path: '/analytics', element: <Analytics /> }],
//   }

interface RoleRouteProps {
  permissions?: Permission[];
  roles?: UserRole[];
}

export function RoleRoute({ permissions, roles }: RoleRouteProps) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  const userRole = user.role as UserRole;

  // Check role restriction
  if (roles && !roles.includes(userRole)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  // Check permission restriction
  if (permissions && !hasAllPermissions(userRole, permissions)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}
