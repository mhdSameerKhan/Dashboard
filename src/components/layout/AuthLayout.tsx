import { Outlet } from 'react-router';
import { APP_NAME } from '@/config/constants';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      {/* Subtle background gradient */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md space-y-8">
        {/* Logo + Branding */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg">
            C
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">{APP_NAME}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your customer relationships with ease
            </p>
          </div>
        </div>

        {/* Page Content (Login / Register form) */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <Outlet />
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </div>
    </div>
  );
}
