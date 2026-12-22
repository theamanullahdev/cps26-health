"use client";
import { useCallback, useEffect, useState } from "react";
import type { VerifyContent } from "@/content/verify";
import { cn } from "@/lib/utils";
import type { RxRow } from "@/server/rxList";
import { filterRows, type Filter } from "./filterRows";
import { ListFilter } from "./ListFilter";

const SAVED = "bh_rx_filter";

/** Every prescription the program holds, with its live fill counter. Tap to load it as a slip. */
export function OnChainList({ c, active, onOpen }: { c: VerifyContent["onChain"]; active: string; onOpen: (r: RxRow) => void }) {
  const [rows, setRows] = useState<RxRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setFailed(false);
    try { const r = await fetch("/api/prescriptions", { cache: "no-store" }); if (!r.ok) throw 0; setRows(await r.json()); } catch { setFailed(true); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 15_000); return () => clearInterval(t); }, [load]);
  // The presenter's choice is remembered on this browser only.
  const [view, setView] = useState<{ filter: Filter; group: boolean }>({ filter: "all", group: true });
  useEffect(() => { try { const v = localStorage.getItem(SAVED); if (v) setView(JSON.parse(v)); } catch {} }, []);
  const save = (v: typeof view) => { setView(v); try { localStorage.setItem(SAVED, JSON.stringify(v)); } catch {} };
  const shown = rows ? filterRows(rows, view.filter, view.group) : null;

  return (
    <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
      <ListFilter c={c} filter={view.filter} group={view.group} onFilter={(filter) => save({ ...view, filter })} onGroup={(group) => save({ ...view, group })} />
      {!rows && !failed && <p className="mt-4 text-sm text-muted-foreground">{c.loading}</p>}
      {failed && !rows && <button type="button" onClick={load} className="mt-4 text-sm font-bold underline">{c.error} {c.retry}</button>}
      <ul className="mt-3 flex flex-col gap-2">
        {shown?.length === 0 && <li className="text-sm text-muted-foreground">{c.none}</li>}
        {shown?.map((r) => {
          const done = r.fillsUsed >= r.fillsTotal;
          return (
            <li key={r.account}>
              <button type="button" onClick={() => onOpen(r)}
                className={cn("w-full r-in border-2 bg-card p-3 text-left transition-colors", active === r.slug ? "border-foreground" : "border-foreground/15 hover:border-foreground/50")}>
                <span className="flex items-baseline justify-between gap-2">
                  <b className="truncate">{r.item} {r.strength}{r.repeats > 0 && <span className="ml-1.5 font-mono text-xs font-normal text-muted-foreground" title={c.repeatsTitle}>{c.repeats.replace("{n}", String(r.repeats + 1))}</span>}</b>
                  {r.live && <span className="shrink-0 rounded-sm bg-lime px-1.5 text-[10px] font-bold uppercase text-ink">{c.fresh}</span>}
                </span>
                <span className="block truncate text-sm text-muted-foreground">{r.patientLabel} · {r.doctor}</span>
                <span className="mt-2 flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"><span className="block h-full bg-foreground" style={{ width: `${(r.fillsUsed / r.fillsTotal) * 100}%` }} /></span>
                  <span className={cn("shrink-0 font-mono text-xs", done && "font-bold")}>{done ? c.usedUp : `${r.fillsUsed}/${r.fillsTotal} ${c.fills}`}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
