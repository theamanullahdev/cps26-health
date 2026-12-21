"use client";
import { useState } from "react";
import type { FundContent } from "@/content/fund";
import { cn } from "@/lib/utils";
import { Timeline } from "./Timeline";

export function FundPage({ c }: { c: FundContent }) {
  const [pick, setPick] = useState(0);
  const d = c.donations[pick];
  return (
    <main className="pb-20 pt-14">
      <header className="bg-espresso px-4 pb-10 pt-10 text-background sm:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="inline-block rounded-sm bg-background/15 px-2 py-1 font-mono text-xs font-bold">{c.preview}</p>
          <p className="mt-5 text-sm font-bold uppercase tracking-wider text-lime">{c.fund}</p>
          <h1 className="display mt-2 text-5xl sm:text-7xl">{c.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-background/80">{c.intro}</p>
          <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-card bg-background/20">
            {c.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse bg-espresso p-3 sm:p-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-background/70">{s.label}</dt>
                <dd className="display whitespace-nowrap text-xl text-lime sm:text-4xl">{s.n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>
      <div className="mx-auto mt-8 grid max-w-5xl gap-8 px-4 sm:px-8 md:grid-cols-[1fr_18rem]">
        <section>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.pickTitle}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {c.donations.map((x, i) => (
              <button key={x.key} onClick={() => setPick(i)} aria-pressed={i === pick}
                className={cn("min-h-11 rounded-md border-2 border-foreground px-3 font-mono text-sm font-bold", i === pick ? "bg-foreground text-background" : "bg-card")}>
                {x.label}
              </button>
            ))}
          </div>
          <div key={d.key} className="mt-6"><Timeline steps={d.steps} /></div>
        </section>
        <aside className="h-fit rounded-card border-2 border-foreground bg-card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.refusedTitle}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {c.refused.map((r) => (
              <li key={r} className="flex gap-2 text-sm"><span className="grid size-5 shrink-0 place-items-center rounded-sm bg-espresso text-xs font-bold text-background">✕</span>{r}</li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}
