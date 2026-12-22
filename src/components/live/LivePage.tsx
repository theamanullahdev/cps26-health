"use client";
import { useState } from "react";
import { Qr } from "@/components/ui-kit/Qr";
import type { LiveContent } from "@/content/live";
import { Headline } from "./Headline";
import { useBoard } from "./useBoard";

/** Projector board. "Present" covers the site chrome and asks for full screen. */
export function LivePage({ c }: { c: LiveContent }) {
  const board = useBoard();
  const [present, setPresent] = useState(false);
  const toggle = () => {
    setPresent((p) => !p);
    if (!present) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  const latest = board?.attempts[0];
  return (
    <main className={`${present ? "fixed inset-0 z-[100]" : "min-h-svh pt-20"} bg-espresso text-background p-6 md:p-10 grid md:grid-cols-[1fr_300px] gap-8 overflow-auto`}>
      <section className="flex flex-col justify-center min-h-[50svh]">
        {latest ? <Headline a={latest} c={c} /> : <p className="display text-4xl opacity-60">{c.waiting}</p>}
      </section>
      <aside className="flex flex-col gap-6">
        <div className="bg-background text-ink rounded-[var(--radius-card)] p-4">
          <Qr path="/try" label={c.scan} className="w-full aspect-square" />
          <p className="mt-3 font-semibold leading-tight">{c.scan}</p>
          <p className="font-mono text-xs opacity-70">{c.scanSub}</p>
        </div>
        {board && (
          <dl className="grid grid-cols-3 md:grid-cols-1 gap-3 font-mono">
            {([["blocked", board.blocked], ["paid", board.paid], ["donated", `Rs ${board.donatedRs.toLocaleString("en-PK")}`]] as const).map(([k, v]) => (
              <div key={k} className="border border-background/20 r-in p-3"><dt className="text-xs opacity-60">{c.totals[k]}</dt><dd className="text-2xl">{v}</dd></div>
            ))}
          </dl>
        )}
        <ul className="text-sm space-y-1 font-mono opacity-80">
          {board?.attempts.slice(1, 6).map((a) => (
            <li key={a.id} className="truncate"><span className={a.ok ? "text-lime" : ""}>{a.ok ? "PAID" : "BLOCKED"}</span> · {a.quote}</li>
          ))}
        </ul>
        <button onClick={toggle} className="mt-auto self-start border border-background/40 r-in px-3 py-1 text-sm">{present ? c.exit : c.present}</button>
      </aside>
    </main>
  );
}
