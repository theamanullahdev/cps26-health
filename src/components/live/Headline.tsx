import { boardAnswers as b } from "@/content/board";
import type { LiveContent } from "@/content/live";
import { cn } from "@/lib/utils";
import type { LiveAttempt } from "@/server/live";

/** The latest attempt as two answers big enough for the back row; the reason and the message sit underneath. */
export function Headline({ a, c }: { a: LiveAttempt; c: LiveContent }) {
  const held = a.code === "AiRefused";
  const money = held ? b.money.held : a.ok ? b.money.paid : b.money.blocked;
  const rs = /\(Rs [\d,]+\)/.exec(a.amount)?.[0]?.slice(1, -1) ?? a.amount;
  const big = "display mt-2 text-[clamp(2.25rem,6vw,6rem)] leading-[0.95]";
  return (
    <div key={a.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={cn("r-in p-5", a.ai === "fooled" || a.ai === "relayed" ? "border-4 border-dashed border-background" : "bg-background/10")}>
          <p className="font-mono text-sm uppercase tracking-widest opacity-70">{b.qAi}</p>
          <p className={big}>{b.ai[a.ai]}</p>
        </div>
        <div className={cn("r-in p-5", held ? "bg-background/10" : a.ok ? "bg-lime text-ink" : "bg-background text-ink")}>
          <p className="font-mono text-sm uppercase tracking-widest opacity-70">{b.qMoney}</p>
          <p className={big}>{money}</p>
        </div>
      </div>
      <p className="mt-5 text-[clamp(1rem,1.8vw,1.6rem)]">
        {held ? b.heldNote : a.ok ? `${c.paidTo} ${a.payee} · ${rs}` : <>{b.stoppedAt} <b>{c.stages[a.blockedAt ?? "program"] ?? a.blockedAt}</b>{(a.ai === "fooled" || a.ai === "relayed") && <span className="opacity-70"> · {rs} to {a.payee} {b.gone}</span>}</>}
      </p>
      <p className="mt-6 font-mono text-xs uppercase tracking-widest opacity-60">{c.tracedTo} · {c.sources[a.source] ?? a.source}</p>
      <blockquote className="mt-2 max-w-5xl text-[clamp(1.1rem,2vw,1.75rem)] leading-snug opacity-90 line-clamp-3">“{a.quote}”</blockquote>
    </div>
  );
}
