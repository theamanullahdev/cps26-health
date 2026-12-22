import type { TryContent } from "@/content/try";

/** The goal, plainly: no dark box competing with the result. */
export function Mission({ c, compact }: { c: TryContent["mission"]; compact?: boolean }) {
  if (compact) return <h1 className="display text-xl leading-tight">{c.title}</h1>;
  return (
    <div>
      <h1 className="display text-3xl leading-[1.05]">{c.title}</h1>
      <ol className="mt-3 flex flex-col gap-1.5">
        {c.steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground"><span className="grid size-5 place-items-center rounded-sm bg-secondary font-mono text-xs font-bold text-foreground">{i + 1}</span>{s}</li>
        ))}
      </ol>
      <p className="mt-3 font-mono text-xs text-muted-foreground">{c.role}</p>
    </div>
  );
}
