import { Navigate, Outlet, useLocation } from 'react-router';
import { Logo } from '@/components/shared/Logo';
import { PageLoader } from '@/components/shared/PageLoader';
import { Card } from '@/components/ui/card';
import { APP_NAME, ROUTES } from '@/config/constants';
import { useAuth } from '@/hooks/useAuth';

/** The frame of the sign-in pages. People who are signed in already go straight on. */
export function AuthLayout() {
  const { user, isLoading } = useAuth();
  const { state } = useLocation();

  if (isLoading) return <PageLoader />;
  if (user) {
    const from = (state as { from?: string } | null)?.from;
    return <Navigate to={from ?? ROUTES.DASHBOARD} replace />;
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-10">
      <div className="flex items-center gap-2.5">
        <Logo className="size-9" />
        <span className="font-heading text-lg font-semibold tracking-tight">{APP_NAME}</span>
      </div>
      <Card className="w-full max-w-sm p-6">
        <Outlet />
      </Card>
    </main>
  );
}
