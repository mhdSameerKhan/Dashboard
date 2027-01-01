import { Navigate, Outlet, useLocation } from 'react-router';
import { PageLoader } from '@/components/shared/PageLoader';
import { ROUTES } from '@/config/constants';
import { useAuth } from '@/hooks/useAuth';

/** Lets signed-in people through. Everyone else signs in first and then comes back here. */
export function ProtectedRoute() {
  const { user, isLoading, hasSignedOut } = useAuth();
  const { pathname, search } = useLocation();

  if (isLoading) return <PageLoader />;
  if (!user) {
    const state = hasSignedOut ? null : { from: pathname + search };
    return <Navigate to={ROUTES.LOGIN} replace state={state} />;
  }

  return <Outlet />;
}
