import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { authApi } from '@/api';
import { AppForm } from '@/components/forms/AppForm';
import { TextField } from '@/components/forms/fields';
import { AuthHeading } from '@/components/shared/AuthHeading';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/config/constants';

export default function ForgotPassword() {
  const [sentTo, setSentTo] = useState('');

  return (
    <>
      {sentTo ? (
        <AuthHeading
          title="Check your inbox"
          description={`If there is an account for ${sentTo}, a link to set a new password is on its way. It works for one hour.`}
        />
      ) : (
        <>
          <AuthHeading
            title="Forgot your password?"
            description="Enter your email address to get a link for a new one."
          />
          <AppForm<{ email: string }>
            submitLabel="Send the link"
            onSubmit={async ({ email }) => {
              await authApi.forgotPassword(email);
              setSentTo(email);
            }}
          >
            <TextField name="email" label="Email" type="email" autoComplete="email" required />
          </AppForm>
        </>
      )}
      <Link
        to={ROUTES.LOGIN}
        className={buttonVariants({ variant: 'ghost', className: 'mt-4 w-full' })}
      >
        <ArrowLeft /> Back to sign in
      </Link>
    </>
  );
}
