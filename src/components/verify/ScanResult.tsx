import type { VerifyContent } from "@/content/verify";
import { cn } from "@/lib/utils";

export type Result = { ok: boolean; checks: ["pass" | "fail" | "skip", string][]; account: string };
const glyph = { pass: "✓", fail: "✕", skip: "–" } as const;

export function ScanResult({ r, c }: { r: Result; c: VerifyContent }) {
  return (
    <div className={cn("rounded-card p-5 [--pad:20px]", r.ok ? "a-grow bg-lime text-ink" : "a-jolt bg-espresso text-background")}>
      <p className="display break-words text-[clamp(1.75rem,3.6vw,3rem)] uppercase leading-none">{r.ok ? "✓" : "✕"} {r.ok ? c.okVerdict : c.noVerdict}</p>
      <p className="mt-2 text-lg opacity-90">{r.ok ? c.okNote : c.noNote}</p>
      <ol className="mt-4 flex flex-col gap-1.5">
        {r.checks.map(([state, text], i) => (
          <li key={text} style={{ animationDelay: `${i * 90}ms` }}
            className={cn("a-fade r-in flex items-start gap-3 p-2", state === "fail" ? "bg-lime text-ink" : "bg-background/10", state === "skip" && "opacity-50")}>
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-sm text-sm font-bold", state === "fail" ? "bg-ink text-lime" : "bg-background/20")}>{glyph[state]}</span>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      <a href={`https://explorer.solana.com/address/${r.account}?cluster=devnet`} target="_blank" rel="noreferrer"
        className="mt-4 inline-flex min-h-9 items-center rounded-sm bg-ink px-3 font-mono text-xs font-bold text-lime">{c.explorer}</a>
    </div>
  );
}
