"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { VerifyContent } from "@/content/verify";
import { cn } from "@/lib/utils";
import { RxSlip } from "./RxSlip";
import { ScanResult } from "./ScanResult";

type Phase = "idle" | "scanning" | "done";

export function VerifyPage({ c }: { c: VerifyContent }) {
  const [pick, setPick] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const k = c.cases[pick];

  const choose = (i: number) => { clearTimeout(timer.current); setPick(i); setPhase("idle"); };
  const scan = () => { setPhase("scanning"); timer.current = setTimeout(() => setPhase("done"), 1100); };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-20 sm:px-8">
      <p className="inline-block rounded-sm bg-secondary px-2 py-1 font-mono text-xs font-bold">{c.preview}</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">{c.title}</h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">{c.intro}</p>
      <div role="tablist" className="mt-8 flex gap-2 overflow-x-auto">
        {c.cases.map((x, i) => (
          <button key={x.key} role="tab" aria-selected={i === pick} onClick={() => choose(i)}
            className={cn("min-h-11 shrink-0 rounded-md border-2 border-foreground px-4 font-bold", i === pick ? "bg-foreground text-background" : "bg-card")}>
            {x.tab}
          </button>
        ))}
      </div>
      <div className="mt-5 grid items-start gap-5 md:grid-cols-2">
        <div>
          <RxSlip k={k} scanning={phase === "scanning"} />
          <Button size="xl" className="mt-3 w-full" disabled={phase === "scanning"} onClick={phase === "done" ? () => choose((pick + 1) % c.cases.length) : scan}>
            {phase === "scanning" ? c.scanning : phase === "done" ? c.reset : c.scan}
          </Button>
        </div>
        {phase === "done" ? <ScanResult k={k} /> : (
          <div className="grid min-h-56 place-items-center rounded-card border-2 border-dashed border-foreground/30 p-6 text-center text-muted-foreground">
            {phase === "scanning" ? <span className="a-beat font-bold">{c.scanning}</span> : c.intro}
          </div>
        )}
      </div>
    </main>
  );
}
