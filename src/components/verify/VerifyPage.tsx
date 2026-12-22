"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { VerifyContent } from "@/content/verify";
import { cn } from "@/lib/utils";
import { OnChainList } from "./OnChainList";
import { RxSlip } from "./RxSlip";
import type { RxRow } from "@/server/rxList";
import { ScanResult, type Result } from "./ScanResult";

type Phase = "idle" | "scanning" | "done";

export function VerifyPage({ c }: { c: VerifyContent }) {
  const [cases, setCases] = useState(c.cases);
  const [pick, setPick] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const run = useRef(0);
  const tabs = useRef<HTMLDivElement>(null);
  const k = cases[pick];

  const choose = (i: number) => { run.current++; setPick(i); setPhase("idle"); setError(""); };
  /** Open a prescription from the chain list as a slip; reuse its tab if it is already there. */
  const open = (row: RxRow) => {
    // On phones the list sits below the slip: bring the slip into view so the tap visibly does something.
    if (!matchMedia("(min-width: 1024px)").matches) requestAnimationFrame(() => tabs.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    const i = cases.findIndex((x) => x.slug === row.slug && x.key !== "edited");
    if (i >= 0) return choose(i);
    setCases((cs) => [...cs, { key: row.slug, tab: row.item, slug: row.slug, patientLabel: row.patientLabel, doctor: row.doctor, slip: row.slip }]);
    choose(cases.length);
  };
  const scan = async () => {
    const mine = ++run.current;
    setPhase("scanning"); setError("");
    try {
      const res = await fetch("/api/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: k.slug, slip: k.slip }) });
      const r = await res.json();
      if (mine !== run.current) return;
      if (!res.ok) { setError(r.error); setPhase("idle"); return; }
      setResult(r); setPhase("done");
    } catch { if (mine === run.current) { setError("Network error. Try again."); setPhase("idle"); } }
  };

  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 pt-20 sm:px-8 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0">
      <p className="inline-block rounded-sm bg-secondary px-2 py-1 font-mono text-xs font-bold">{c.network}</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">{c.title}</h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{c.intro}</p>
      <div ref={tabs} role="tablist" className="mt-8 flex scroll-mt-20 gap-2 overflow-x-auto">
        {cases.map((x, i) => (
          <button key={x.key} role="tab" aria-selected={i === pick} onClick={() => choose(i)}
            className={cn("min-h-11 shrink-0 rounded-md border-2 border-foreground px-4 font-bold", i === pick ? "bg-foreground text-background" : "bg-card")}>
            {x.tab}
          </button>
        ))}
      </div>
      <div className="mt-5 grid items-start gap-5 md:grid-cols-2">
        <div>
          <RxSlip k={k} scanning={phase === "scanning"} />
          <Button size="xl" className="mt-3 w-full" disabled={phase === "scanning"} onClick={phase === "done" ? () => choose((pick + 1) % cases.length) : scan}>
            {phase === "scanning" ? c.scanning : phase === "done" ? c.reset : c.scan}
          </Button>
        </div>
        {phase === "done" && result ? <ScanResult r={result} c={c} /> : (
          <div className="grid min-h-56 place-items-center rounded-card border-2 border-dashed border-foreground/30 p-6 text-center text-muted-foreground">
            {phase === "scanning" ? <span className="a-beat font-bold">{c.scanning}</span> : error || c.intro}
          </div>
        )}
      </div>
      </div>
      <OnChainList c={c.onChain} active={k.slug} onOpen={open} />
    </main>
  );
}
