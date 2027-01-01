import { Link } from 'react-router';
import { ShieldOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/constants';
import { usePermissions } from '@/hooks/usePermissions';

export default function Unauthorized() {
  const { roleLabel } = usePermissions();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
        <ShieldOff className="h-10 w-10 text-destructive" />
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Access Denied</h1>
        <p className="max-w-md text-base text-muted-foreground">
          You don&apos;t have permission to access this page. Your current role
          is <span className="font-medium text-foreground">{roleLabel}</span>.
        </p>
      </div>
      <div className="flex flex-col items-center gap-3">
        <Button render={<Link to={ROUTES.DASHBOARD} />}>
          Go to Dashboard
        </Button>
        <p className="text-xs text-muted-foreground">
          If you believe this is a mistake, contact your administrator.
        </p>
      </div>
    </div>
  );
}
