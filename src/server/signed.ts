import { desc, eq } from "drizzle-orm";
import { db, schema } from "../db/index.ts";
import type { RxContent } from "./chain/hash.ts";
import { doctors, prescriptions, type RxDef } from "./registry.ts";

export type LiveRx = RxDef & { tx: string; at: string };

let cache: { at: number; list: Promise<LiveRx[]> } | null = null;

/** Prescriptions signed live, newest first. Cached for 5 s; signing clears the cache. */
export function liveRxs(): Promise<LiveRx[]> {
  if (cache && Date.now() - cache.at < 5_000) return cache.list;
  const list = db().select().from(schema.signedRx).orderBy(desc(schema.signedRx.id)).limit(30)
    .then((rows) => rows.map(toDef)).catch(() => [] as LiveRx[]);
  cache = { at: Date.now(), list };
  return list;
}
export const clearLiveRxs = () => { cache = null; };

const toDef = (r: typeof schema.signedRx.$inferSelect): LiveRx => ({
  slug: r.slug, doctor: r.doctor as keyof typeof doctors, fund: "family", patientLabel: "Nasreen Bibi, 64, Multan",
  content: r.content as RxContent, maxPerFillRs: r.maxPerFillRs, tx: r.tx, at: r.createdAt.toISOString(),
});

/** A prescription by slug: the fixed demo set first, then the ones signed live. */
export async function findRx(slug: string): Promise<RxDef | undefined> {
  const fixed = prescriptions.find((r) => r.slug === slug);
  if (fixed) return fixed;
  const [row] = await db().select().from(schema.signedRx).where(eq(schema.signedRx.slug, slug)).limit(1);
  return row ? toDef(row) : undefined;
}
