import { RefreshCcw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ErrorFallback({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="bg-destructive/10 flex size-11 items-center justify-center rounded-full">
        <TriangleAlert className="text-destructive size-5" />
      </div>
      <p className="text-muted-foreground max-w-sm text-sm">{message}</p>
      <Button variant="outline" onClick={onRetry}>
        <RefreshCcw /> Try again
      </Button>
    </div>
  );
}
