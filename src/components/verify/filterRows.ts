import type { RxRow } from "@/server/rxList";

export const FILTERS = ["all", "today", "open", "used"] as const;
export type Filter = (typeof FILTERS)[number];
export type Shown = RxRow & { repeats: number };

const keep: Record<Filter, (r: RxRow) => boolean> = {
  all: () => true,
  today: (r) => r.live,
  open: (r) => r.fillsUsed < r.fillsTotal,
  used: (r) => r.fillsUsed >= r.fillsTotal,
};

/**
 * Apply the chosen filter. With `group`, identical prescriptions in the same state (same slip, same fills used)
 * show once, newest first, with a count of the repeats. Nothing is removed from the chain or the database.
 */
export function filterRows(rows: RxRow[], filter: Filter, group: boolean): Shown[] {
  const out: Shown[] = [];
  const seen = new Map<string, Shown>();
  for (const r of rows.filter(keep[filter])) {
    const k = [r.item, r.strength, r.quantity, r.patientLabel, r.doctor, r.fillsUsed, r.fillsTotal].join("|");
    const first = group ? seen.get(k) : undefined;
    if (first) { first.repeats++; continue; }
    const row = { ...r, repeats: 0 };
    seen.set(k, row);
    out.push(row);
  }
  return out;
}
