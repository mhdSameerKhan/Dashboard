import { Link } from 'react-router';
import { AppForm } from '@/components/forms/AppForm';
import { NewPasswordFields, TextField } from '@/components/forms/fields';
import { AuthHeading } from '@/components/shared/AuthHeading';
import { ROUTES } from '@/config/constants';
import { useAuth } from '@/hooks/useAuth';
import type { ProfileInput } from '@/types';

export default function Register() {
  const { register } = useAuth();

  return (
    <>
      <AuthHeading
        title="Create an account"
        description="New accounts start as Member. An admin can change the role."
      />
      <AppForm<ProfileInput & { password: string; confirmPassword: string }>
        submitLabel="Create account"
        onSubmit={register}
      >
        <div className="grid grid-cols-2 gap-4">
          <TextField
            name="firstName"
            label="First name"
            autoComplete="given-name"
            maxLength={50}
            required
          />
          <TextField
            name="lastName"
            label="Last name"
            autoComplete="family-name"
            maxLength={50}
            required
          />
        </div>
        <TextField name="email" label="Email" type="email" autoComplete="email" required />
        <NewPasswordFields label="Password" />
      </AppForm>
      <p className="text-muted-foreground mt-6 text-center text-sm">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="text-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
