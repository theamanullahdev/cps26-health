import { traceCopy as t } from "@/content/trace";
import type { Trace } from "@/lib/trace";
import { cn } from "@/lib/utils";

const glyph = { pass: "✓", fail: "✕", info: "!", skip: "–", fooled: "!" } as const;

/** The checks a request walks through, with the one that stopped it called out. */
export function TraceList({ trace }: { trace: Trace }) {
  return (
    <div className="r-in mt-4 bg-background/10 p-2.5 [--pad:12px]">
      <p className="px-1 text-xs font-bold uppercase tracking-wider opacity-80">
        {trace.blockedAt ? `${t.blockedAt}: ${t.labels[trace.blockedAt]}` : t.allPassed}
      </p>
      <ol className="mt-2 flex flex-col gap-1">
        {trace.stages.map((s, i) => { const hit = s.key === trace.blockedAt; return (
          <li key={s.key} style={{ animationDelay: `${i * 70}ms` }}
            className={cn("a-fade grid grid-cols-[1.75rem_1fr] items-start gap-x-2 rounded-sm px-1.5 py-1.5",
              hit && "bg-lime text-ink", s.state === "skip" && "opacity-45", s.state === "fooled" && "border-2 border-dashed border-current")}>
            <span className={cn("grid size-6 place-items-center rounded-sm text-sm font-bold",
              hit ? "bg-ink text-lime" : "bg-background/20")}>{glyph[s.state]}</span>
            <span className="min-w-0">
              <span className="block text-sm font-bold uppercase tracking-wide">
                {i + 1}. {t.labels[s.key]}
                {hit && <span className="ml-2 rounded-sm bg-ink px-1.5 py-0.5 text-[10px] text-lime">{t.stopped}</span>}
              </span>
              {s.note && <span className="block text-sm opacity-85">{s.note}</span>}
            </span>
          </li>
        ); })}
      </ol>
    </div>
  );
}
