import { Compass } from 'lucide-react';
import { MessagePage } from '@/components/shared/MessagePage';

export default function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center">
      <MessagePage
        icon={Compass}
        title="Page not found"
        description="This address does not lead anywhere. It may have been moved or typed wrong."
      />
    </main>
  );
}
