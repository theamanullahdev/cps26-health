import type { TryContent } from "@/content/try";

/** What the program knows: the patient, the fund, the signed prescription. */
export function PatientFile({ c }: { c: TryContent["patient"] }) {
  const rows = [c.fund, c.rx, c.payee, c.filled];
  return (
    <aside className="rounded-card border-2 border-foreground bg-card p-4 [--pad:16px]">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.title}</p>
      <p className="display mt-1 text-xl">{c.name}</p>
      <dl className="mt-3 flex flex-col gap-2">
        {rows.map((r) => (
          <div key={r.label} className="r-in bg-secondary p-2.5">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{r.label}</dt>
            <dd className="text-sm font-bold">{r.value}</dd>
            {"by" in r && <dd className="mt-0.5 font-mono text-xs text-green">{String(r.by)}</dd>}
          </div>
        ))}
      </dl>
    </aside>
  );
}
