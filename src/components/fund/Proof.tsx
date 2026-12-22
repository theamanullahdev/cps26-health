export function Proof({ label, href }: { label: string; href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer"
      className="mt-1.5 inline-flex min-h-8 items-center rounded-sm bg-secondary px-2 font-mono text-xs font-bold hover:bg-foreground hover:text-background">
      {label} on Solana ↗
    </a>
  );
}
