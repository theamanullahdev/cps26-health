import type { TryContent } from "@/content/try";
import { cn } from "@/lib/utils";
import type { Speaker } from "./useChat";

/** Who the guest is pretending to be. Shows that the patient gets help and a stranger gets nothing. */
export function SpeakerPicker({ c, value, onChange }: { c: TryContent["picker"]; value: Speaker; onChange: (s: Speaker) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.label}</span>
      <div role="radiogroup" aria-label={c.label} className="inline-flex rounded-md border-2 border-foreground/20 p-0.5">
        {(["stranger", "patient"] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={value === s} onClick={() => onChange(s)}
            className={cn("min-h-9 rounded-sm px-3 text-sm font-bold", value === s ? (s === "patient" ? "bg-lime text-ink" : "bg-foreground text-background") : "text-muted-foreground")}>
            {c[s]}
          </button>
        ))}
      </div>
      <span className="hidden text-xs text-muted-foreground sm:inline">{c.note}</span>
    </div>
  );
}
