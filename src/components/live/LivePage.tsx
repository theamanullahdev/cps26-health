"use client";
import { useState } from "react";
import { Qr } from "@/components/ui-kit/Qr";
import type { LiveContent } from "@/content/live";
import { Headline } from "./Headline";
import { useBoard } from "./useBoard";

/** Projector board. The QR sits centre stage, black on white, until people have scanned; then switch to results. */
export function LivePage({ c }: { c: LiveContent }) {
  const board = useBoard();
  const [present, setPresent] = useState(false);
  const [scan, setScan] = useState(true);
  const toggle = () => {
    setPresent((p) => !p);
    if (!present) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  const latest = board?.attempts[0];
  const shell = `${present ? "fixed inset-0 z-[100]" : "min-h-svh pt-16"} bg-espresso text-background p-4 md:p-8 overflow-hidden`;
  return (
    <main className={shell}>
      <div className="absolute right-4 bottom-4 z-10 flex gap-2 text-sm">
        <button onClick={() => setScan((s) => !s)} className="bg-background text-ink r-in px-3 py-1">{scan ? c.results : c.showQr}</button>
        <button onClick={toggle} className="border border-background/40 r-in px-3 py-1">{present ? c.exit : c.present}</button>
      </div>
      {scan ? (
        <section className="h-full min-h-[80svh] flex flex-col items-center justify-center gap-4 text-center">
          <p className="display text-[clamp(2rem,4.5vw,4.5rem)]">{c.scan}</p>
          <div className="bg-white p-[2vmin] rounded-[var(--radius-card)]">
            <Qr path="/try" label={c.scan} className="block w-[min(68vh,80vw)] aspect-square [&_svg]:w-full [&_svg]:h-full [&_rect]:fill-white [&_path]:fill-black" />
          </div>
          <p className="font-mono text-[clamp(1rem,2vw,1.75rem)]">{c.scanSub}</p>
        </section>
      ) : (
        <div className="grid md:grid-cols-[1fr_280px] gap-8 h-full min-h-[80svh]">
          <section className="flex flex-col justify-center">
            {latest ? <Headline a={latest} c={c} /> : <p className="display text-4xl opacity-60">{c.waiting}</p>}
          </section>
          <aside className="flex flex-col gap-2 justify-center">
            {board && (["fooled", "lost", "blocked", "paid", "donated"] as const).map((k) => (
              <div key={k} className="border border-background/20 r-in px-3 py-1.5 font-mono">
                <p className="text-xs opacity-60">{c.totals[k]}</p>
                <p className="text-2xl">{k === "donated" ? `Rs ${board.donatedRs.toLocaleString("en-PK")}` : k === "lost" ? "Rs 0" : board[k]}</p>
              </div>
            ))}
            <div className="bg-white p-2 r-in w-32 self-start"><Qr path="/try" label={c.scan} className="block w-full aspect-square" /></div>
          </aside>
        </div>
      )}
    </main>
  );
}
