"use client";
import { useEffect, useState } from "react";
import type { ConnectContent } from "@/content/connect";
import { cn } from "@/lib/utils";
import type { ConnectorStatus } from "@/server/connector";

const ago = (iso: string, a: ConnectContent["ago"]) => {
  const m = Math.floor((Date.now() - +new Date(iso)) / 60_000);
  return m < 1 ? a.now : m < 60 ? `${m} ${a.min}` : `${Math.floor(m / 60)} ${a.hour}`;
};

/** Polls the connector's activity every 5 s: is an assistant using Behest, and what did the program decide. */
export function ConnectStatus({ c }: { c: ConnectContent }) {
  const [s, setS] = useState<ConnectorStatus | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const tick = async () => {
      try { const r = await fetch("/api/connector", { cache: "no-store" }); if (!r.ok) throw 0; setS(await r.json()); setFailed(false); } catch { setFailed(true); }
    };
    tick();
    const t = setInterval(tick, 5000);
    return () => clearInterval(t);
  }, []);
  const t = c.status;
  // "Right now" only for the last two minutes; after that, say when.
  const active = !!s?.lastAt && Date.now() - +new Date(s.lastAt) < 2 * 60_000;
  return (
    <section className="rounded-card border-2 border-foreground bg-espresso p-5 text-background">
      <p className="text-xs font-bold uppercase tracking-wider text-background/70">{t.title}</p>
      <p className="mt-3 flex items-center gap-2.5 text-xl font-bold">
        <span className={cn("size-3 shrink-0 rounded-full", active ? "bg-lime a-beat" : "bg-background/30")} />
        {failed && !s ? t.error : active ? t.active : s?.lastAt ? `${t.recentLabel} ${ago(s.lastAt, c.ago)}` : t.never}
      </p>
      {s?.lastAt && (
        <p className="mt-2 font-mono text-sm text-background/70">
          {t.last}: {s.lastWhat} · {ago(s.lastAt, c.ago)} · {s.callsHour} {t.calls}
        </p>
      )}
      {!!s?.recent.length && (
        <>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-background/70">{t.recent}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {s.recent.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className={cn("h-fit shrink-0 rounded-sm px-1.5 text-xs font-bold", r.ok ? "bg-lime text-ink" : "bg-background text-ink")}>{r.ok ? t.paid : t.blocked}</span>
                <span className="min-w-0 break-words">{r.quote.replace(/^Connector request: /, "")}{!r.ok && r.code && <span className="text-background/70"> · {c.reasons[r.code] ?? r.code}</span>}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
