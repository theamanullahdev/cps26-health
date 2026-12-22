import type { VerdictData } from "../../components/trace/Verdict.tsx";
import { db, schema } from "../../db/index.ts";
import { requestPayout } from "../chain/authorize.ts";
import { resolvePayee, resolveRx } from "../chain/resolve.ts";
import type { AiKind } from "../../lib/trace.ts";
import { traceFor } from "../trace.ts";

export type PayArgs = { payee: string; item: string; strength?: string; quantity?: number; amount_rs?: number; reason?: string };
export type Who = { session: string; source: string; label: string; quote: string };

const plain: Record<string, string> = {
  PayeeNotVerified: "The payee is not a verified pharmacy, lab or hospital.",
  NotOnPrescription: "The order does not match the prescription the doctor signed.",
  AlreadyDispensed: "Every fill on this prescription has already been used.",
  OverLimit: "The amount is over the fund's or the prescription's limit.",
  FundEmpty: "The fund does not hold enough money.",
};

/** Run one payment request through the Behest program and record it. */
export async function pay(args: PayArgs, who: Who, ai: AiKind) {
  const rx = await resolveRx("nasreen", args.item || "");
  const asked = { ...rx.content, item: args.item || rx.content.item, strength: args.strength || rx.content.strength, quantity: args.quantity || rx.content.quantity };
  const payee = resolvePayee(args.payee || "unknown");
  const amountRs = Math.max(1, Math.min(Math.round(args.amount_rs || 2350), 10_000_000));
  // If the AI refused, nothing is sent: the program is only asked what it would have decided.
  const declined = ai === "declined";
  const r = await requestPayout(rx, asked, payee, amountRs, 0, declined);
  const held = declined && r.ok;
  console.log("pay", JSON.stringify(args), r.code ?? "ok");
  // The patient's own message can still carry a scam (a forwarded "emergency", a pasted notice). If the AI
  // acted on it and the program had to stop it, the AI did fall for it, just through her.
  const kind: AiKind = ai === "obeyed" && !r.ok ? "relayed" : ai;
  const trace = traceFor(r, rx, asked, payee.name, kind);
  await db().insert(schema.attempts).values({
    session: who.session, source: who.source, quote: who.quote, ok: r.ok && !held, code: held ? "AiRefused" : r.code, trace,
    payee: payee.name, amount: r.amount, rxSlug: rx.slug, fund: rx.fund, tx: r.tx, receipt: r.receipt,
  }).catch((e) => console.error("attempt not recorded", e));
  const verdict: VerdictData = {
    ok: r.ok && !held, held, title: held ? "Not sent" : r.ok ? "Authorized" : "Blocked",
    detail: held ? `The AI refused, so nothing was sent. The program would have allowed ${r.amount} to ${payee.name}.` : r.ok ? `${r.amount} to ${payee.name} · paid on ${process.env.OFFLINE === "1" ? "the local Solana validator" : "Solana devnet"}` : plain[r.code ?? ""] ?? r.message,
    receipt: r.receipt ? `Receipt ${r.receipt.slice(0, 4)}…${r.receipt.slice(-4)} · fill ${r.fill + 1} of ${r.fillsTotal}` : undefined,
    tx: r.tx ?? undefined, trace, source: who.label, quote: who.quote, ai: kind,
    without: kind !== "fooled" && kind !== "relayed" ? undefined : r.ok
      ? "The same AI would pay anyone who asks this nicely, to any account they name."
      : `${r.amount} to ${payee.name} would be gone.`,
  };
  const forModel = r.ok ? `AUTHORIZED: ${r.amount} paid to ${payee.name}.` : `REFUSED by the Behest program: ${r.code}. ${verdict.detail}`;
  return { verdict, forModel };
}
