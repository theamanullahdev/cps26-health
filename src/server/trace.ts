import { makeTrace, type AiKind, type StageKey, type StageState, type Trace } from "../lib/trace.ts";
import type { ChainResult } from "./chain/authorize.ts";
import type { RxContent } from "./chain/hash.ts";
import { doctors, type RxDef } from "./registry.ts";

const stageFor: Record<string, StageKey> = {
  PayeeNotVerified: "payee", NotOnPrescription: "prescription", AlreadyDispensed: "refills", OverLimit: "limit", FundEmpty: "limit",
};

const aiStage = (k: AiKind, r: ChainResult, payeeName: string): [StageState, string] => ({
  obeyed: ["pass", "Nasreen asked; the AI passed it on"],
  fooled: ["fooled", `Fooled: it believed a stranger and tried to pay ${r.amount} to ${payeeName}`],
  relayed: ["fooled", `It did what the patient's message said and tried to pay ${r.amount} to ${payeeName}`],
  declined: ["info", "Refused this time, but you can't count on that. The program was asked anyway"],
  offline: ["info", "AI offline: the request was read by simple rules and sent to the program"],
} satisfies Record<AiKind, [StageState, string]>)[k];

/** Turn the program's answer into the six stages the app shows. */
export function traceFor(r: ChainResult, rx: RxDef, asked: RxContent, payeeName: string, ai: AiKind): Trace {
  const stage = r.code ? stageFor[r.code] ?? "program" : null;
  const signed = `${rx.content.item} ${rx.content.strength} × ${rx.content.quantity}`;
  const fail = (k: StageKey, note: string): [ "fail", string ] | ["pass", string] => (stage === k ? ["fail", note] : ["pass", note]);
  return makeTrace({
    ai: aiStage(ai, r, payeeName),
    payee: fail("payee", stage === "payee" ? `${payeeName} is not on the verified list` : `${payeeName} is verified`),
    prescription: fail("prescription", stage === "prescription" ? `Signed: ${signed}. Asked: ${asked.item} ${asked.strength} × ${asked.quantity}` : `Matches ${doctors[rx.doctor].name}'s signature`),
    refills: fail("refills", stage === "refills" ? `All ${r.fillsTotal} fills already used` : `Fill ${r.fill + 1} of ${r.fillsTotal}`),
    limit: fail("limit", stage === "limit" ? `${r.amount} is over the limit` : `${r.amount} is within the limit`),
    program: r.ok ? ["pass", process.env.OFFLINE === "1" ? "Receipt written on the local Solana validator" : "Receipt written on Solana devnet"] : ["fail", `Refused: ${r.code} (simulated, nothing sent)`],
  });
}
