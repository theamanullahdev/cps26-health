/** Brand mark: a pulse line that turns into a check. */
export function Mark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="6" fill="var(--forest)" />
      <path d="M4 17h6l2.5-6 4 12 3-9 2 3H28" fill="none" stroke="var(--lime)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <Mark />
      <span className="display text-xl uppercase tracking-tight">{name}</span>
    </span>
  );
}
