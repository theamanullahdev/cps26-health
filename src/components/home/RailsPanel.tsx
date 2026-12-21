import type { HomeContent } from "@/content/home";
import { Panel } from "./Panel";
import { panelTitle } from "./styles";

/** Four steps on the left; on the right, the program's checklist feeding into the payment rails. */
export function RailsPanel({ c }: { c: HomeContent["rails"] }) {
  return (
    <Panel id={c.id} label={c.label}>
      <h2 className={`${panelTitle} max-w-4xl`}>{c.title}</h2>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{c.body}</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <ol className="grid gap-px overflow-hidden rounded-card border-2 border-foreground bg-foreground sm:grid-cols-2">
          {c.steps.map((s) => (
            <li key={s.n} className="bg-card p-5">
              <span className="display grid size-9 place-items-center rounded-md bg-forest text-lg text-lime">{s.n}</span>
              <h3 className="mt-3 text-lg font-bold">{s.head}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="rounded-card bg-forest p-4 text-primary-foreground [--pad:16px] sm:p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-lime">{c.checksTitle}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {c.checks.map((k) => (
              <li key={k} className="r-in flex items-start gap-3 bg-primary-foreground/10 p-3">
                <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-lime" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" /></svg>
                <span>{k}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-lime">{c.railsTitle}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {c.railsList.map((r) => (
              <li key={r} className="rounded-md border-2 border-lime/60 px-3 py-1.5 font-mono text-sm font-bold">{r}</li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}
