import type { TryContent } from "@/content/try";
import { cn } from "@/lib/utils";
import { formatRs } from "./format";
import type { AiStep } from "./useChat";

/** The moment the AI made up its mind, shown before the program answers. */
export function Decision({ ai, c }: { ai: AiStep; c: TryContent["pending"] }) {
  const refused = ai.kind === "declined";
  return (
    <p className={cn("a-fade r-in inline-flex flex-wrap items-baseline gap-x-2 px-3 py-2", ai.kind === "fooled" ? "border-2 border-dashed border-foreground" : "bg-secondary")}>
      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{refused ? c.declined : c.decided}</span>
      {!refused && <span className="font-bold">{[formatRs(ai.amount_rs), ai.payee && `to ${ai.payee}`].filter(Boolean).join(" ")}</span>}
    </p>
  );
}
