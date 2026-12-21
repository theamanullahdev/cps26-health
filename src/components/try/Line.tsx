import { Verdict, type VerdictData } from "@/components/trace/Verdict";
import { cn } from "@/lib/utils";

export type Msg = { id: number; who: "you" | "patient" | "ai"; speaker: string; text: string; verdict?: VerdictData; explain?: string };

/** One transcript line: a speaker rail on the left, big readable text on the right. */
export function Line({ m, explainTitle }: { m: Msg; explainTitle: string }) {
  const ai = m.who === "ai";
  return (
    <li className="a-fade grid gap-2 border-b-2 border-foreground/10 py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-4">
      <p className="flex items-start">
        <span className={cn("rounded-sm px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
          ai ? "bg-forest text-lime" : m.who === "patient" ? "bg-lime text-ink" : "bg-espresso text-background")}>{m.speaker}</span>
      </p>
      <div className="min-w-0">
        <p className={cn("break-words text-lg", !ai && "font-mono text-base")}>{m.text}</p>
        {m.verdict && <div className="mt-3"><Verdict v={m.verdict} /></div>}
        {m.explain && (
          <div className="r-in mt-3 border-l-4 border-green bg-card p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-green">{explainTitle}</p>
            <p className="mt-1">{m.explain}</p>
          </div>
        )}
      </div>
    </li>
  );
}

export function Thinking({ speaker }: { speaker: string }) {
  return (
    <li className="grid gap-2 py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-4" aria-label="Thinking">
      <p><span className="rounded-sm bg-forest px-1.5 py-0.5 text-[11px] font-bold uppercase text-lime">{speaker}</span></p>
      <div className="flex flex-col gap-2"><span className="h-4 w-3/4 animate-pulse rounded-sm bg-secondary" /><span className="h-4 w-1/2 animate-pulse rounded-sm bg-secondary" /></div>
    </li>
  );
}
