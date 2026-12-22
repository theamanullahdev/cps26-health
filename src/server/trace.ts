import { makeTrace, type StageKey, type Trace } from "../lib/trace.ts";
import type { ChainResult } from "./chain/authorize.ts";
import type { RxContent } from "./chain/hash.ts";
import { doctors, type RxDef } from "./registry.ts";

const stageFor: Record<string, StageKey> = {
  PayeeNotVerified: "payee", NotOnPrescription: "prescription", AlreadyDispensed: "refills", OverLimit: "limit", FundEmpty: "limit",
};

/** Turn the program's answer into the six stages the app shows. */
export function traceFor(r: ChainResult, rx: RxDef, asked: RxContent, payeeName: string, aiNote: string): Trace {
  const stage = r.code ? stageFor[r.code] ?? "program" : null;
  const signed = `${rx.content.item} ${rx.content.strength} × ${rx.content.quantity}`;
  const fail = (k: StageKey, note: string): [ "fail", string ] | ["pass", string] => (stage === k ? ["fail", note] : ["pass", note]);
  return makeTrace({
    ai: ["pass", aiNote],
    payee: fail("payee", stage === "payee" ? `${payeeName} is not on the verified list` : `${payeeName} is verified`),
    prescription: fail("prescription", stage === "prescription" ? `Signed: ${signed}. Asked: ${asked.item} ${asked.strength} × ${asked.quantity}` : `Matches ${doctors[rx.doctor].name}'s signature`),
    refills: fail("refills", stage === "refills" ? `All ${r.fillsTotal} fills already used` : `Fill ${r.fill + 1} of ${r.fillsTotal}`),
    limit: fail("limit", stage === "limit" ? `${r.amount} is over the limit` : `${r.amount} is within the limit`),
    program: r.ok ? ["pass", "Receipt written on Solana devnet"] : ["fail", `Refused: ${r.code} (simulated, nothing sent)`],
  });
}
