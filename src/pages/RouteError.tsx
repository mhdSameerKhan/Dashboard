import { RefreshCcw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Shown when a page crashes or when its code could not be loaded. */
export default function RouteError() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="bg-destructive/10 flex size-12 items-center justify-center rounded-full">
        <TriangleAlert className="text-destructive size-6" />
      </div>
      <div>
        <h1 className="font-heading text-xl font-semibold">This page could not be shown</h1>
        <p className="text-muted-foreground mt-1 text-sm">Loading it again usually helps.</p>
      </div>
      <Button onClick={() => window.location.reload()}>
        <RefreshCcw /> Load again
      </Button>
    </main>
  );
}
