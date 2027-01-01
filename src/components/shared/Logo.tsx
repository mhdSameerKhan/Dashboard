/** Four blocks of a dashboard. The same shape is used for public/favicon.svg. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <g className="fill-primary-foreground">
        <rect x="8" y="8" width="7" height="10" rx="2" />
        <rect x="17" y="8" width="7" height="5" rx="2" opacity=".65" />
        <rect x="8" y="20" width="7" height="4" rx="2" opacity=".65" />
        <rect x="17" y="15" width="7" height="9" rx="2" />
      </g>
    </svg>
  );
}
