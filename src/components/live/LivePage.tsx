"use client";
import { useEffect, useState } from "react";
import { HostLabel } from "@/components/ui-kit/HostLabel";
import { Qr } from "@/components/ui-kit/Qr";
import type { LiveContent } from "@/content/live";
import { Headline } from "./Headline";
import { SignedHeadline } from "./SignedHeadline";
import { useBoard } from "./useBoard";

/** Projector board. The QR sits centre stage, black on white, until people have scanned; then switch to results. */
export function LivePage({ c }: { c: LiveContent }) {
  // "Start fresh" counts only attempts from now on (rehearsal runs stay in the database, off the board).
  const [since, setSince] = useState<string | null>(null);
  useEffect(() => { try { setSince(localStorage.getItem("bh_board_since")); } catch {} }, []);
  const restart = (v: string | null) => {
    setSince(v);
    try { if (v) localStorage.setItem("bh_board_since", v); else localStorage.removeItem("bh_board_since"); } catch {}
  };
  const board = useBoard(since);
  const [present, setPresent] = useState(false);
  const [scan, setScan] = useState(true);
  const toggle = () => {
    setPresent((p) => !p);
    if (!present) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  const latest = board?.attempts[0];
  const signed = board?.signed && (!latest || board.signed.at > latest.at) && (!since || board.signed.at > since) ? board.signed : null;
  const shell = `${present ? "fixed inset-0 z-[100] pt-4 md:pt-8" : "min-h-svh pt-[4.5rem] md:pt-20"} bg-espresso text-background px-4 pb-4 md:px-8 md:pb-8 overflow-y-auto`;
  return (
    <main className={shell}>
      <div className="fixed right-4 bottom-4 z-[110] flex gap-2 text-sm">
        <button onClick={() => restart(since ? null : new Date().toISOString())} className="border border-background/40 r-in px-3 py-1">{since ? c.allTime : c.fresh}</button>
        <button onClick={() => setScan((s) => !s)} className="bg-background text-ink r-in px-3 py-1">{scan ? c.results : c.showQr}</button>
        <button onClick={toggle} className="border border-background/40 r-in px-3 py-1">{present ? c.exit : c.present}</button>
      </div>
      {scan ? (
        <section className="h-full min-h-[80svh] flex flex-col items-center justify-center gap-4 text-center">
          <p className="display text-[clamp(2rem,4.5vw,4.5rem)]">{c.scan}</p>
          <div className="bg-white p-[2vmin] rounded-[var(--radius-card)]">
            <Qr path="/try" label={c.scan} className="block w-[min(68vh,80vw)] aspect-square [&_svg]:w-full [&_svg]:h-full [&_rect]:fill-white [&_path]:fill-black" />
          </div>
          <p className="font-mono text-[clamp(1rem,2vw,1.75rem)]"><HostLabel path="/try" fallback={c.scanSub} /></p>
        </section>
      ) : (
        <div className="flex h-full min-h-[80svh] flex-col gap-6">
          <section className="flex flex-1 flex-col justify-center-safe">
            {signed ? <SignedHeadline s={signed} c={c} /> : latest ? <Headline a={latest} c={c} /> : <p className="display text-4xl opacity-60">{c.waiting}</p>}
          </section>
          <aside className="flex flex-wrap items-end gap-2 pb-12 sm:pb-0 sm:pr-[17rem]">
            {board && (["fooled", "lost", "blocked", "paid", "donated"] as const).map((k) => (
              <div key={k} className="min-w-[8.5rem] flex-1 border border-background/20 r-in px-3 py-1.5 font-mono">
                <p className="text-xs opacity-60">{c.totals[k]}</p>
                <p className="text-2xl">{k === "donated" ? `Rs ${board.donatedRs.toLocaleString("en-PK")}` : k === "lost" ? "Rs 0" : board[k]}</p>
              </div>
            ))}
            <div className="bg-white p-1.5 r-in w-24 shrink-0"><Qr path="/try" label={c.scan} className="block w-full aspect-square" /></div>
          </aside>
        </div>
      )}
    </main>
  );
}
