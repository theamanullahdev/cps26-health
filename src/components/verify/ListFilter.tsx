"use client";
import type { VerifyContent } from "@/content/verify";
import { cn } from "@/lib/utils";
import { FILTERS, type Filter } from "./filterRows";

type Props = { c: VerifyContent["onChain"]; filter: Filter; group: boolean; onFilter: (f: Filter) => void; onGroup: (g: boolean) => void };

const chip = (on: boolean) => cn("min-h-8 shrink-0 rounded-md border px-2.5 text-xs font-bold", on ? "border-foreground bg-foreground text-background" : "border-foreground/25 bg-card hover:border-foreground/60");

/** Choose which prescriptions the list shows, and whether identical repeats collapse into one row. */
export function ListFilter({ c, filter, group, onFilter, onGroup }: Props) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={c.filterLabel}>
      {FILTERS.map((f) => (
        <button key={f} type="button" aria-pressed={filter === f} onClick={() => onFilter(f)} className={chip(filter === f)}>{c.filters[f]}</button>
      ))}
      <button type="button" aria-pressed={group} onClick={() => onGroup(!group)} className={chip(group)}>{c.group}</button>
    </div>
  );
}
