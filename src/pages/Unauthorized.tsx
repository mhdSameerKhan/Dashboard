import { ShieldOff } from 'lucide-react';
import { MessagePage } from '@/components/shared/MessagePage';
import { usePermissions } from '@/hooks/usePermissions';

export default function Unauthorized() {
  const { roleLabel } = usePermissions();

  return (
    <MessagePage
      icon={ShieldOff}
      title="No access"
      description={`Your role, ${roleLabel}, cannot open this page. An admin can change your role.`}
    />
  );
}
