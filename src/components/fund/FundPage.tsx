"use client";
import Link from "next/link";
import { useState } from "react";
import type { FundContent } from "@/content/fund";
import { cn } from "@/lib/utils";
import type { Trail } from "@/server/fund";
import { DonateBox } from "./DonateBox";
import { Timeline } from "./Timeline";

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

export function FundPage({ c, t, fund }: { c: FundContent; t: Trail; fund: string }) {
  const [pick, setPick] = useState(() => Math.max(0, t.donations.findIndex((x) => x.uses.length > 0)));
  const d = t.donations[Math.min(pick, t.donations.length - 1)];
  const stats = [[rs(t.inRs), c.stats.in], [rs(t.outRs), c.stats.out], [String(t.payouts), c.stats.payouts]];
  return (
    <main className="pb-20 pt-14">
      <header className="bg-espresso px-4 pb-10 pt-8 text-background sm:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="inline-block rounded-sm bg-background/15 px-2 py-1 font-mono text-xs font-bold">{c.network}</p>
          <nav className="mt-5 flex gap-2">
            {c.tabs.map((x) => (
              <Link key={x.slug} href={`/fund?f=${x.slug}`} aria-current={x.slug === fund ? "page" : undefined}
                className={cn("flex min-h-10 items-center rounded-md px-3 text-sm font-bold", x.slug === fund ? "bg-lime text-ink" : "bg-background/10")}>{x.label}</Link>
            ))}
          </nav>
          <p className="mt-5 text-sm font-bold uppercase tracking-wider text-lime">{t.name}</p>
          <h1 className="display mt-2 text-5xl sm:text-7xl">{c.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-background/80">{c.intro}</p>
          <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-card bg-background/20">
            {stats.map(([n, label]) => (
              <div key={label} className="flex min-w-0 flex-col-reverse bg-espresso p-2.5 sm:p-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-background/70">{label}</dt>
                <dd className="display whitespace-nowrap text-[clamp(0.85rem,4.1vw,1.25rem)] text-lime sm:text-4xl">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>
      <div className="mx-auto mt-8 grid max-w-5xl gap-8 px-4 sm:px-8 md:grid-cols-[1fr_18rem]">
        <section>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.pickTitle}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {t.donations.map((x, i) => (
              <button key={x.id} onClick={() => setPick(i)} aria-pressed={x === d}
                className={cn("min-h-11 rounded-md border-2 border-foreground px-3 font-mono text-sm font-bold", x === d ? "bg-foreground text-background" : "bg-card")}>
                {rs(x.rs)} · {x.donor}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{c.pooledNote}</p>
          {d && <div key={d.id} className="mt-6"><Timeline d={d} c={c} /></div>}
        </section>
        {/* On phones the aside dissolves so the donate box leads; on wider screens it is the right column. */}
        <aside className="contents md:flex md:h-fit md:flex-col md:gap-4">
          <div className="order-first md:order-none"><DonateBox fund={fund} c={c.donate} /></div>
          <div className="rounded-card border-2 border-foreground bg-card p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.refusedTitle}</p>
            <ul className="mt-3 flex flex-col gap-2.5">
              {t.refused.map((r, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="grid size-5 shrink-0 place-items-center rounded-sm bg-espresso text-xs font-bold text-background">✕</span>
                  <span className="min-w-0"><span className="block break-words font-mono text-xs">“{r.quote}”</span><span className="font-bold">{c.reasons[r.reason as keyof typeof c.reasons] ?? r.reason}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
