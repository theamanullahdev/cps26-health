import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "../db/index.ts";
import { chain } from "./chain/client.ts";
import { rxAddress } from "./chain/ids.ts";
import { lamportsToRs } from "./chain/money.ts";
import { fundPda } from "./chain/pda.ts";
import { doctors, funds, payees, prescriptions, type FundSlug, type RxDef } from "./registry.ts";
import { liveRxs } from "./signed.ts";

export type Use = { item: string; patient: string; doctor: string; payee: string; rs: number; rail: string; receipt: string; at: string };
export type DonationTrail = { id: number; donor: string; rs: number; rail: string; tx: string | null; at: string; uses: Use[]; leftRs: number };
export type Trail = { name: string; kind: string; inRs: number; outRs: number; payouts: number; donations: DonationTrail[]; refused: { quote: string; reason: string; at: string }[] };

const payeeBy = new Map<string, string>(Object.values(payees).map((p) => [p.key, p.name]));

/** Follow every rupee: donations in, receipts out, matched first in, first out. All payouts read from Solana. */
const cache = new Map<FundSlug, { at: number; trail: Promise<Trail> }>();

/** Public devnet RPC is slow at scanning accounts; reuse a trail for 15 s, and drop it after a donation. */
export function fundTrail(slug: FundSlug, fresh = false): Promise<Trail> {
  const hit = cache.get(slug);
  if (!fresh && hit && Date.now() - hit.at < 15_000) return hit.trail;
  const trail = loadTrail(slug);
  cache.set(slug, { at: Date.now(), trail });
  trail.catch(() => cache.delete(slug));
  return trail;
}

async function loadTrail(slug: FundSlug): Promise<Trail> {
  const f = funds[slug];
  const { program } = chain();
  const key = fundPda(f.id);
  const [acct, receipts, gifts, refused, live] = await Promise.all([
    program.account.fund.fetch(key),
    program.account.receipt.all([{ memcmp: { offset: 8, bytes: key.toBase58() } }]),
    db().select().from(schema.donations).where(eq(schema.donations.fund, slug)).orderBy(asc(schema.donations.id)),
    db().select().from(schema.attempts).where(eq(schema.attempts.ok, false)).orderBy(desc(schema.attempts.id)).limit(5),
    liveRxs(),
  ]);
  const rxBy = new Map<string, RxDef>([...prescriptions, ...live].map((r) => [rxAddress(r.slug).toBase58(), r]));
  const outs = receipts.map((r) => r.account).sort((a, b) => a.at.toNumber() - b.at.toNumber()).map((r, i) => {
    const rx = rxBy.get(r.prescription.toBase58());
    return {
      left: lamportsToRs(r.amount.toNumber()),
      base: {
        item: rx ? `${rx.content.item} (${rx.content.strength})` : "Prescription", patient: rx?.patientLabel ?? "Patient",
        doctor: rx ? doctors[rx.doctor].name : "Doctor", payee: payeeBy.get(r.payee.toBase58()) ?? "Provider",
        rail: r.rail === 0 ? "Paid on Solana" : "Off-chain rail (sandbox)", receipt: receipts.find((x) => x.account === r)?.publicKey.toBase58() ?? "",
        at: new Date(r.at.toNumber() * 1000).toISOString(),
      }, i,
    };
  });
  let o = 0;
  const donations = gifts.map((g) => {
    let left = g.amountRs;
    const uses: Use[] = [];
    while (left > 0 && o < outs.length) {
      const take = Math.min(left, outs[o].left);
      uses.push({ ...outs[o].base, rs: take });
      left -= take; outs[o].left -= take;
      if (outs[o].left <= 0) o++;
    }
    return { id: g.id, donor: g.donor === "You (live demo)" ? "Guest at the demo" : g.donor, rs: g.amountRs, rail: g.rail, tx: g.tx, at: g.createdAt.toISOString(), uses, leftRs: left };
  }).reverse();
  return {
    name: f.name, kind: f.kind, inRs: lamportsToRs(acct.totalIn.toNumber()), outRs: lamportsToRs(acct.totalOut.toNumber()), payouts: acct.payouts,
    donations, refused: refused.map((r) => ({ quote: r.quote.slice(0, 120), reason: r.code ?? "Refused", at: r.createdAt.toISOString() })),
  };
}
