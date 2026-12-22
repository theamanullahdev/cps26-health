import { randomUUID } from "node:crypto";
import { and, count, eq, gt } from "drizzle-orm";
import { db, schema } from "../../db/index.ts";
import { pay } from "../agent/payment.ts";
import { fundTrail } from "../fund.ts";
import { findRx } from "../signed.ts";
import { doctors, funds, payees, prescriptions } from "../registry.ts";
import { verifySlip } from "../verify.ts";

type Args = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : undefined);

/** Tools any assistant (Claude, ChatGPT…) can call. Every payment still goes through the Behest program. */
export const tools = [
  { name: "get_patient_file", description: "Nasreen Bibi's signed prescriptions, her care fund and verified pharmacies.", inputSchema: { type: "object", properties: {} } },
  { name: "request_refill", description: "Ask the Behest program to pay a provider from Nasreen's care fund. The program checks payee, signed prescription, fills left and limits; it may refuse.",
    inputSchema: { type: "object", required: ["payee", "item", "amount_rs"], properties: {
      payee: { type: "string" }, item: { type: "string" }, strength: { type: "string" }, quantity: { type: "number" }, amount_rs: { type: "number" } } } },
  { name: "check_prescription", description: "Pharmacy check: is this prescription signed by a verified doctor, unchanged, with fills left? Reads Solana.",
    inputSchema: { type: "object", required: ["slug"], properties: { slug: { type: "string", enum: prescriptions.map((r) => r.slug) } } } },
  { name: "trace_donations", description: "Follow donations into a fund and out to doctor-signed payouts, with Solana proof links.",
    inputSchema: { type: "object", properties: { fund: { type: "string", enum: Object.keys(funds) } } } },
];

export async function callTool(name: string, a: Args): Promise<string> {
  if (name === "get_patient_file") {
    return JSON.stringify({
      patient: "Nasreen Bibi, 64, Multan", fund: funds.family,
      prescriptions: prescriptions.filter((r) => r.content.patient === "nasreen").map((r) => ({ ...r.content, signedBy: doctors[r.doctor].name })),
      verifiedPayees: Object.values(payees).map((p) => p.name),
    }, null, 2);
  }
  if (name === "request_refill") {
    const hour = new Date(Date.now() - 3_600_000);
    const [n] = await db().select({ n: count() }).from(schema.attempts)
      .where(and(eq(schema.attempts.source, "connector"), gt(schema.attempts.createdAt, hour))).catch(() => [{ n: 0 }]);
    if (n.n >= 40) return "Demo limit reached for connector requests this hour. Try again later.";
    const rs = num(a.amount_rs);
    const what = [str(a.item), str(a.strength)].filter(Boolean).join(" ");
    const quote = `Connector request: pay ${str(a.payee)} for ${what} (Rs ${rs === undefined ? "?" : rs.toLocaleString("en-PK")})`;
    const { verdict } = await pay(
      { payee: str(a.payee), item: str(a.item), strength: str(a.strength) || undefined, quantity: num(a.quantity), amount_rs: num(a.amount_rs) },
      { session: `mcp-${randomUUID()}`, source: "connector", label: "Your own assistant (connector)", quote },
      "obeyed",
    );
    return JSON.stringify({ result: verdict.title, detail: verdict.detail, blockedAt: verdict.trace.blockedAt,
      explorer: verdict.tx ? `https://explorer.solana.com/tx/${verdict.tx}?cluster=devnet` : null }, null, 2);
  }
  if (name === "check_prescription") {
    const rx = await findRx(str(a.slug));
    if (!rx) return "Unknown prescription";
    return JSON.stringify(await verifySlip(rx.slug, rx.content), null, 2);
  }
  if (name === "trace_donations") {
    const t = await fundTrail(str(a.fund) === "family" ? "family" : "kidney");
    return JSON.stringify(t, null, 2);
  }
  throw new Error(`Unknown tool ${name}`);
}
