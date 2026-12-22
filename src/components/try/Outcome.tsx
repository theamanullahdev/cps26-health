import type { VerdictData } from "@/components/trace/Verdict";
import type { TryContent } from "@/content/try";
import { traceCopy } from "@/content/trace";
import { cn } from "@/lib/utils";
import { Checks } from "./Checks";

type C = TryContent["outcome"];

/** Two answers carry the result; the proof link sits beside them; everything else folds away. */
export function Outcome({ v, c, explain }: { v: VerdictData; c: C; explain?: string }) {
  const ai = c.ai[v.ai ?? "fooled"];
  const stop = v.trace.stages.find((s) => s.key === v.trace.blockedAt);
  const amount = /\(Rs [\d,]+\)/.exec(v.without ?? "")?.[0]?.slice(1, -1);
  return (
    <article className="a-fade rounded-card border-2 border-foreground/15 bg-card p-3 [--pad:12px] sm:p-4">
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className={cn("r-in p-3 sm:p-4", v.ai === "fooled" || v.ai === "relayed" ? "border-2 border-dashed border-foreground" : "bg-secondary")}>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.qAi}</p>
          <p className="display mt-1 text-2xl sm:text-4xl">{ai.big}</p>
          <p className="mt-1 text-sm text-muted-foreground">{ai.small}</p>
        </div>
        <div className={cn("r-in p-3 sm:p-4", v.held ? "bg-secondary" : v.ok ? "bg-lime text-ink" : "bg-espresso text-background")}>
          <p className="text-xs font-bold uppercase tracking-wider opacity-70">{c.qMoney}</p>
          <p className="display mt-1 text-2xl sm:text-4xl">{v.held ? c.held : v.ok ? c.paid : c.blocked}</p>
          <p className="mt-1 text-sm opacity-80">{v.held ? c.heldSmall : v.ok ? v.detail : amount ? `${c.without} ${amount} gone` : c.nothingMoved}</p>
        </div>
      </div>
      <p className="mt-3 text-base">
        {v.held ? v.detail : stop ? <><b>{c.stoppedAt} {traceCopy.labels[stop.key].toLowerCase()}:</b> {stop.note}</> : v.detail}
      </p>
      {v.proof && (
        <a href={v.proof.href} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-10 items-center gap-2 font-bold underline decoration-2 underline-offset-4">
          {v.proof.label} ↗
        </a>
      )}
      {v.proof?.note && <p className="text-sm text-muted-foreground">{v.proof.note}</p>}
      <details className="group mt-3 border-t border-foreground/10 pt-2">
        <summary className="cursor-pointer list-none py-1 text-sm font-bold text-muted-foreground group-open:text-foreground">
          <span className="inline-block transition-transform group-open:rotate-90">›</span> {c.details}
        </summary>
        <Checks trace={v.trace} />
        {explain && <p className="mt-2 text-sm text-muted-foreground">{explain}</p>}
        {v.ok && v.without && <p className="mt-2 text-sm text-muted-foreground"><b>{c.without}</b> {v.without}</p>}
      </details>
    </article>
  );
}
