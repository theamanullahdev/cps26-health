import type { VerdictData } from "../../components/trace/Verdict.tsx";
import { rxAddress } from "../chain/ids.ts";
import { payeePda, PROGRAM_ID } from "../chain/pda.ts";
import { resolvePayee, resolveRx } from "../chain/resolve.ts";
import type { PayArgs } from "./payment.ts";

export type Proof = { href: string; label: string; note: string };
const ex = (kind: "tx" | "address", id: string) => `https://explorer.solana.com/${kind}/${id}?cluster=devnet`;

/**
 * Every verdict links to something anyone can open on Solana. A refusal sends nothing, so it links to the
 * account the program compared against: the payee's (missing) registry record, or the signed prescription.
 */
export async function proofFor(v: VerdictData, args: PayArgs): Promise<Proof> {
  if (v.tx) return { href: ex("tx", v.tx), label: "See the payment on Solana", note: "The transaction and the receipt it wrote." };
  const at = v.trace.blockedAt;
  if (at === "payee") {
    const key = payeePda(resolvePayee(args.payee || "unknown").key).toBase58();
    return { href: ex("address", key), label: "Look this payee up on Solana", note: "Its registry address is empty: no verified record exists." };
  }
  if (at === "prescription" || at === "refills" || at === "limit") {
    const rx = await resolveRx("nasreen", args.item || "");
    return { href: ex("address", rxAddress(rx.slug).toBase58()), label: "See the signed prescription on Solana", note: "The fingerprint, fills used and limit it was checked against." };
  }
  return { href: ex("address", PROGRAM_ID.toBase58()), label: "See the Behest program on Solana", note: "The rules that decided." };
}
