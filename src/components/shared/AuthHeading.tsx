import { usePageTitle } from '@/hooks/usePageTitle';

/** The title of the sign-in pages. */
export function AuthHeading({ title, description }: { title: string; description: string }) {
  usePageTitle(title);

  return (
    <div className="mb-6">
      <h1 className="font-heading text-lg font-semibold tracking-tight">{title}</h1>
      <p className="text-muted-foreground mt-1 text-sm">{description}</p>
    </div>
  );
}
