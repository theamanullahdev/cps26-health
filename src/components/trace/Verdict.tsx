import { traceCopy } from "@/content/trace";
import type { Trace } from "@/lib/trace";
import { cn } from "@/lib/utils";
import { TraceList } from "./TraceList";

export type VerdictData = {
  ok: boolean;
  title: string;
  detail: string;
  receipt?: string;
  tx?: string;
  trace: Trace;
  source: string;
  quote: string;
};

function Glyph({ ok }: { ok: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[1em] shrink-0" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true">
      {ok ? <path d="M4 12.5l5 5L20 6.5" className="a-ink" /> : <path d="M5 5l14 14M19 5L5 19" />}
    </svg>
  );
}

/** Verdicts differ by fill and shape (espresso cross vs lime check), never red vs green. */
export function Verdict({ v }: { v: VerdictData }) {
  return (
    <article className={cn("rounded-card p-4 [--pad:16px] sm:p-5", v.ok ? "a-grow bg-lime text-ink" : "a-jolt bg-espresso text-background")}>
      <header className="display flex items-center gap-2.5 text-2xl uppercase sm:text-3xl"><Glyph ok={v.ok} />{v.title}</header>
      <p className="mt-1.5 opacity-85">{v.detail}</p>
      {v.receipt && <p className="mt-2 inline-block rounded-sm bg-ink px-2 py-1 font-mono text-xs font-bold text-lime">{v.receipt}</p>}
      {v.tx && (
        <a href={`https://explorer.solana.com/tx/${v.tx}?cluster=devnet`} target="_blank" rel="noreferrer"
          className="ml-2 mt-2 inline-flex min-h-8 items-center rounded-sm bg-ink px-2 font-mono text-xs font-bold text-lime underline-offset-2 hover:underline">
          See it on Solana Explorer ↗
        </a>
      )}
      <TraceList trace={v.trace} />
      <div className="r-in mt-3 bg-background p-3 text-foreground">
        <p className="font-mono text-xs font-bold uppercase tracking-wide text-muted-foreground">{traceCopy.traced} · {v.source}</p>
        <p className="mt-1 break-words font-mono text-sm">“{v.quote}”</p>
      </div>
    </article>
  );
}
