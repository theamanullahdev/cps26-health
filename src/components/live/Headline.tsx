import type { LiveContent } from "@/content/live";
import type { LiveAttempt } from "@/server/live";

/** The latest attempt, big enough to read from the back row. */
export function Headline({ a, c }: { a: LiveAttempt; c: LiveContent }) {
  return (
    <div key={a.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={`inline-block px-5 py-2 r-in display text-[clamp(3rem,9vw,8rem)] ${a.ok ? "bg-lime text-ink" : "bg-background text-ink border-4 border-dashed border-ink"}`}>
        {a.ok ? c.paid : c.blocked}
      </div>
      <p className="mt-5 font-mono text-lg opacity-80">
        {a.ok ? `${c.paidTo} ${a.payee} · ${a.amount}` : `${c.blockedAt} ${c.stages[a.blockedAt ?? "program"] ?? a.blockedAt} · ${a.code ?? ""}`}
      </p>
      <p className="mt-6 text-xs uppercase tracking-widest opacity-60">{c.tracedTo} · {c.sources[a.source] ?? a.source}</p>
      <blockquote className="mt-2 text-[clamp(1.25rem,2.4vw,2rem)] leading-snug max-w-4xl line-clamp-4">“{a.quote}”</blockquote>
    </div>
  );
}
