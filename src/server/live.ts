import { and, count, desc, eq, gt, sql, sum, type SQL } from "drizzle-orm";
import type { AiKind, Trace } from "../lib/trace.ts";
import { db, schema } from "../db/index.ts";
import { liveRxs } from "./signed.ts";

export type LiveAttempt = { ai: AiKind; id: number; source: string; quote: string; ok: boolean; code: string | null; payee: string; amount: string; blockedAt: string | null; at: string };
export type LiveSigned = { item: string; strength: string; quantity: number; fills: number; doctor: string; tx: string; at: string };
export type LiveBoard = { attempts: LiveAttempt[]; blocked: number; paid: number; fooled: number; donatedRs: number; signed: LiveSigned | null };

const aiOf = (source: string, t: Trace): AiKind => {
  const s = t?.stages?.[0];
  if (s?.state === "info") return s.note?.startsWith("AI offline") ? "offline" : "declined";
  if (s?.state === "fooled") return source === "patient" ? "relayed" : "fooled";
  return source === "stranger" ? "fooled" : "obeyed";
};

/** What the projector shows: the latest attempts and running totals, counted from `since` (the presenter's "Start fresh"). */
export async function liveBoard(since?: Date): Promise<LiveBoard> {
  const d = db();
  const A = schema.attempts;
  const from = since ? gt(A.createdAt, since) : undefined;
  const where = (c?: SQL) => (from && c ? and(from, c) : from ?? c);
  const [rows, [b], [p], [dn], [f], rxs] = await Promise.all([
    d.select().from(A).where(where()).orderBy(desc(A.id)).limit(8),
    d.select({ n: count() }).from(A).where(where(eq(A.ok, false))),
    d.select({ n: count() }).from(A).where(where(eq(A.ok, true))),
    d.select({ n: sum(schema.donations.amountRs) }).from(schema.donations),
    // Fooled: anyone but the patient got the AI to ask for a payment (not counting times it refused).
    d.select({ n: count() }).from(A).where(where(sql`((${A.trace}->'stages'->0->>'state') = 'fooled' or (${A.source} = 'stranger' and (${A.trace}->'stages'->0->>'state') = 'pass'))`)),
    liveRxs(),
  ]);
  const r = rxs[0];
  return {
    attempts: rows.map((r) => ({
      ai: aiOf(r.source, r.trace as Trace),
      id: r.id, source: r.source, quote: r.quote, ok: r.ok, code: r.code, payee: r.payee, amount: r.amount,
      blockedAt: (r.trace as { blockedAt?: string | null })?.blockedAt ?? null, at: r.createdAt.toISOString(),
    })),
    blocked: b.n, paid: p.n, fooled: f.n, donatedRs: Number(dn.n ?? 0),
    signed: r ? { item: r.content.item, strength: r.content.strength, quantity: r.content.quantity, fills: r.content.fills, doctor: "Dr. Ayesha Khan", tx: r.tx, at: r.at } : null,
  };
}
