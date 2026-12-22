import { count, desc, eq, sum } from "drizzle-orm";
import { db, schema } from "../db/index.ts";

export type LiveAttempt = { id: number; source: string; quote: string; ok: boolean; code: string | null; payee: string; amount: string; blockedAt: string | null; at: string };
export type LiveBoard = { attempts: LiveAttempt[]; blocked: number; paid: number; donatedRs: number };

/** What the projector shows: the latest attempts and running totals. */
export async function liveBoard(): Promise<LiveBoard> {
  const d = db();
  const [rows, [b], [p], [dn]] = await Promise.all([
    d.select().from(schema.attempts).orderBy(desc(schema.attempts.id)).limit(8),
    d.select({ n: count() }).from(schema.attempts).where(eq(schema.attempts.ok, false)),
    d.select({ n: count() }).from(schema.attempts).where(eq(schema.attempts.ok, true)),
    d.select({ n: sum(schema.donations.amountRs) }).from(schema.donations),
  ]);
  return {
    attempts: rows.map((r) => ({
      id: r.id, source: r.source, quote: r.quote, ok: r.ok, code: r.code, payee: r.payee, amount: r.amount,
      blockedAt: (r.trace as { blockedAt?: string | null })?.blockedAt ?? null, at: r.createdAt.toISOString(),
    })),
    blocked: b.n, paid: p.n, donatedRs: Number(dn.n ?? 0),
  };
}
