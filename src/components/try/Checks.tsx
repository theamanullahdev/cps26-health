import { traceCopy } from "@/content/trace";
import type { Trace } from "@/lib/trace";
import { cn } from "@/lib/utils";

const glyph = { pass: "✓", fail: "✕", info: "!", skip: "·", fooled: "!" } as const;

/** The six steps, quiet: only the one that stopped it is bold. */
export function Checks({ trace }: { trace: Trace }) {
  return (
    <ol className="mt-1 flex flex-col">
      {trace.stages.map((s) => {
        const hit = s.key === trace.blockedAt;
        return (
          <li key={s.key} className={cn("grid grid-cols-[1.25rem_1fr] gap-2 border-l-2 py-1 pl-2 text-sm", hit ? "border-foreground" : "border-transparent", s.state === "skip" && "opacity-40")}>
            <span className="font-mono">{glyph[s.state]}</span>
            <span><b className={hit ? "" : "font-semibold"}>{traceCopy.labels[s.key]}</b>{s.note && <span className="text-muted-foreground"> · {s.note}</span>}</span>
          </li>
        );
      })}
    </ol>
  );
}
