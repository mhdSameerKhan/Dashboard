import { useEffect, useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router';
import { AppForm } from '@/components/forms/AppForm';
import { TextField } from '@/components/forms/fields';
import { AuthHeading } from '@/components/shared/AuthHeading';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Label } from '@/components/ui/label';
import { IS_DEMO, ROUTES } from '@/config/constants';
import { getRoleLabel, USER_ROLES, type UserRole } from '@/config/permissions';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/lib/toast';
import { fullName } from '@/lib/utils';
import type { User } from '@/types';

const ROLE_NOTES: Record<UserRole, string> = {
  admin: 'Sees and changes everything',
  manager: 'Everything except users',
  member: 'No analytics, cannot delete',
};

/** One account for each role. The sample accounts have no passwords. */
function SampleAccounts() {
  const { login } = useAuth();
  const [accounts, setAccounts] = useState<User[]>([]);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    void import('@/demo/store').then(({ store }) =>
      setAccounts(
        Object.values(USER_ROLES).flatMap((role) =>
          store.users.filter((user) => user.role === role && user.isActive).slice(-1)
        )
      )
    );
  }, []);

  const signIn = async (user: User) => {
    setBusyId(user.id);
    try {
      await login({ email: user.email, password: '', rememberMe: false });
    } catch (error) {
      toast.error(error);
      setBusyId('');
    }
  };

  return (
    <>
      <AuthHeading
        title="Choose an account"
        description="This is a demo with sample data. Each role sees a different dashboard."
      />
      <ul className="min-h-52 space-y-2">
        {accounts.map((user) => (
          <li key={user.id}>
            <button
              type="button"
              disabled={busyId !== ''}
              onClick={() => void signIn(user)}
              className="group hover:bg-accent focus-visible:border-ring focus-visible:ring-ring/50 flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 disabled:opacity-60"
            >
              <UserAvatar name={fullName(user)} className="size-9" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {getRoleLabel(user.role)}{' '}
                  <span className="text-muted-foreground font-normal">· {fullName(user)}</span>
                </span>
                <span className="text-muted-foreground block truncate text-xs">
                  {ROLE_NOTES[user.role]}
                </span>
              </span>
              {busyId === user.id ? (
                <Loader2 className="text-muted-foreground size-4 animate-spin" />
              ) : (
                <ArrowRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function SignInForm() {
  const { login } = useAuth();
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <>
      <AuthHeading title="Sign in" description="Use the email and password of your account." />
      <AppForm<{ email: string; password: string }>
        submitLabel="Sign in"
        onSubmit={({ email, password }) => login({ email, password, rememberMe })}
      >
        <TextField name="email" label="Email" type="email" autoComplete="email" required />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
        />
        <div className="flex items-center justify-between gap-4 text-sm">
          <Label className="font-normal">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="accent-primary size-4"
            />
            Remember me
          </Label>
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-primary underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </AppForm>
      <p className="text-muted-foreground mt-6 text-center text-sm">
        No account yet?{' '}
        <Link to={ROUTES.REGISTER} className="text-primary underline-offset-4 hover:underline">
          Create one
        </Link>
      </p>
    </>
  );
}

export default function Login() {
  return IS_DEMO ? <SampleAccounts /> : <SignInForm />;
}
