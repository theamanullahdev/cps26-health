import type { VerifyContent } from "@/content/verify";
import { cn } from "@/lib/utils";

type Case = VerifyContent["cases"][number];
const glyph = { pass: "✓", fail: "✕", skip: "–" } as const;

export function ScanResult({ k }: { k: Case }) {
  return (
    <div className={cn("rounded-card p-5 [--pad:20px]", k.ok ? "a-grow bg-lime text-ink" : "a-jolt bg-espresso text-background")}>
      <p className="display text-4xl uppercase sm:text-5xl">{k.ok ? "✓" : "✕"} {k.verdict}</p>
      <p className="mt-2 text-lg opacity-90">{k.note}</p>
      <ol className="mt-4 flex flex-col gap-1.5">
        {k.checks.map(([state, text], i) => (
          <li key={text} style={{ animationDelay: `${i * 90}ms` }}
            className={cn("a-fade r-in flex items-start gap-3 p-2", state === "fail" ? "bg-lime text-ink" : "bg-background/10", state === "skip" && "opacity-50")}>
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-sm text-sm font-bold", state === "fail" ? "bg-ink text-lime" : "bg-background/20")}>{glyph[state]}</span>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
