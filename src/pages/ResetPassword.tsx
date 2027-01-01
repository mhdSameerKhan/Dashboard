import { useNavigate, useParams } from 'react-router';
import { authApi } from '@/api';
import { AppForm } from '@/components/forms/AppForm';
import { NewPasswordFields } from '@/components/forms/fields';
import { AuthHeading } from '@/components/shared/AuthHeading';
import { ROUTES } from '@/config/constants';
import { toast } from '@/lib/toast';

export default function ResetPassword() {
  const { token = '' } = useParams();
  const navigate = useNavigate();

  return (
    <>
      <AuthHeading
        title="Set a new password"
        description="You will be signed out on all other devices."
      />
      <AppForm<{ password: string; confirmPassword: string }>
        submitLabel="Set password"
        onSubmit={async (values) => {
          await authApi.resetPassword(token, values);
          toast.success('Password changed. Please sign in.');
          navigate(ROUTES.LOGIN, { replace: true });
        }}
      >
        <NewPasswordFields />
      </AppForm>
    </>
  );
}
