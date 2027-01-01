import { useState, type ReactNode } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { authApi } from '@/api';
import { AppForm } from '@/components/forms/AppForm';
import { NewPasswordFields, TextField } from '@/components/forms/fields';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IS_DEMO } from '@/config/constants';
import { useAuth } from '@/hooks/useAuth';
import { useDialog } from '@/hooks/useDialog';
import { usePermissions } from '@/hooks/usePermissions';
import { useTheme } from '@/hooks/useTheme';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';
import type { Theme } from '@/providers/ThemeProvider';
import type { ProfileInput } from '@/types';

const THEMES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Same as device', icon: Monitor },
];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className="grid gap-5 p-5 sm:p-6 md:grid-cols-3 md:gap-8">
      <div>
        <h2 className="font-heading text-sm font-semibold">{title}</h2>
        <p className="text-muted-foreground mt-1 text-sm">{description}</p>
      </div>
      <div className="md:col-span-2 md:max-w-md">{children}</div>
    </Card>
  );
}

function ProfileForm() {
  const { user: current, setUser } = useAuth();
  // The fields start with these values. What is saved later does not change them from outside.
  const [user] = useState(current);
  if (!user) return null;

  return (
    <AppForm<ProfileInput>
      submitLabel="Save profile"
      onSubmit={async (values) => {
        const answer = await authApi.updateProfile(values);
        setUser(answer.user);
        toast.success('Profile saved');
      }}
      renderFooter={(submit) => <div>{submit}</div>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          name="firstName"
          label="First name"
          autoComplete="given-name"
          defaultValue={user.firstName}
          maxLength={50}
          required
        />
        <TextField
          name="lastName"
          label="Last name"
          autoComplete="family-name"
          defaultValue={user.lastName}
          maxLength={50}
          required
        />
      </div>
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={user.email}
        required
      />
    </AppForm>
  );
}

function PasswordForm() {
  // A new key gives empty fields after the password was changed.
  const [count, setCount] = useState(0);

  return (
    <AppForm<{ currentPassword: string; password: string }>
      key={count}
      submitLabel="Change password"
      onSubmit={async ({ currentPassword, password }) => {
        await authApi.changePassword({ currentPassword, password });
        toast.success('Password changed');
        setCount((current) => current + 1);
      }}
      renderFooter={(submit) => <div>{submit}</div>}
    >
      <TextField
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        required
      />
      <NewPasswordFields />
    </AppForm>
  );
}

function ThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset>
      <legend className="sr-only">Theme</legend>
      <div className="grid grid-cols-3 gap-3">
        {THEMES.map(({ value, label, icon: Icon }) => (
          <label
            key={value}
            className={cn(
              'has-focus-visible:ring-ring/50 flex cursor-pointer flex-col items-center gap-2 rounded-lg border px-2 py-4 text-center text-sm transition-colors has-focus-visible:ring-3',
              theme === value
                ? 'border-primary bg-primary/5 text-primary'
                : 'text-muted-foreground hover:bg-accent'
            )}
          >
            <input
              type="radio"
              name="theme"
              value={value}
              checked={theme === value}
              onChange={() => setTheme(value)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SampleDataReset({ onReset }: { onReset: () => void }) {
  const confirm = useDialog();
  const { setUser } = useAuth();

  return (
    <>
      <Button variant="outline" onClick={() => confirm.show()}>
        Reset the sample data
      </Button>
      <ConfirmDialog
        open={confirm.open}
        onOpenChange={confirm.onOpenChange}
        title="Reset the sample data?"
        description="Everything you added or changed in this browser is replaced by the original data."
        confirmLabel="Reset"
        onConfirm={async () => {
          const { resetStore } = await import('@/demo/store');
          setUser(resetStore());
          onReset();
          toast.success('The sample data is back');
        }}
      />
    </>
  );
}

export default function Settings() {
  const { roleLabel } = usePermissions();
  const [resets, setResets] = useState(0);

  return (
    <>
      <PageHeader title="Settings" description={`You are signed in as ${roleLabel}.`} />

      <Section title="Profile" description="Your name is shown next to everything you do here.">
        <ProfileForm key={resets} />
      </Section>
      <Section title="Appearance" description="Only changes how it looks in this browser.">
        <ThemePicker />
      </Section>
      {IS_DEMO ? (
        <Section
          title="Sample data"
          description="This dashboard runs on made-up data that is kept in your browser."
        >
          <SampleDataReset onReset={() => setResets(resets + 1)} />
        </Section>
      ) : (
        <Section title="Password" description="Use one that you do not use anywhere else.">
          <PasswordForm />
        </Section>
      )}
    </>
  );
}
