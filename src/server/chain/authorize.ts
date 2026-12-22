import { BN } from "@coral-xyz/anchor";
import { randomBytes } from "node:crypto";
import { funds, type RxDef } from "../registry.ts";
import { chain } from "./client.ts";
import { rxHash, type RxContent } from "./hash.ts";
import { rxAddress } from "./ids.ts";
import { formatAmount, rsToLamports } from "./money.ts";
import { fundPda, payeePda, receiptPda } from "./pda.ts";
import type { PayeeTarget } from "./resolve.ts";

export type ChainResult = {
  ok: boolean;
  code: string | null; // program error name when refused
  message: string;
  tx: string | null;
  receipt: string | null;
  fill: number;
  fillsTotal: number;
  amount: string;
  simulatedOnly: boolean;
};

const errName = (logs: string[] | undefined, e: unknown) => {
  const line = (logs ?? []).find((l) => l.includes("Error Code:")) ?? String((e as Error)?.message ?? e);
  const code = /Error Code: (\w+)/.exec(line)?.[1] ?? "Unknown";
  const msg = /Error Message: (.+?)\.?$/.exec(line)?.[1] ?? line;
  return { code, msg };
};

/** Ask the Behest program to authorize a payout. Refusals are simulated (free); approvals are sent. */
export async function requestPayout(rx: RxDef, content: RxContent, payee: PayeeTarget, amountRs: number, rail: 0 | 1): Promise<ChainResult> {
  const { program, relayer } = chain();
  const rxKey = rxAddress(rx.slug);
  const state = await program.account.prescription.fetch(rxKey);
  const lamports = rsToLamports(amountRs);
  const settlement = rail === 1 ? [...randomBytes(32)] : Array(32).fill(0);
  const call = program.methods
    .authorize(rxHash(content), new BN(lamports), rail, settlement)
    .accountsPartial({
      relayer: relayer.publicKey, fund: fundPda(funds[rx.fund].id), prescription: rxKey,
      payeeWallet: payee.key, payeeRecord: payeePda(payee.key), receipt: receiptPda(rxKey, state.fillsUsed),
    });
  const base = { fill: state.fillsUsed, fillsTotal: state.fillsTotal, amount: formatAmount(lamports) };
  try {
    await call.simulate();
  } catch (e) {
    const { code, msg } = errName((e as { simulationResponse?: { logs?: string[] } }).simulationResponse?.logs ?? (e as { logs?: string[] }).logs, e);
    return { ...base, ok: false, code, message: msg, tx: null, receipt: null, simulatedOnly: true };
  }
  const tx = await call.rpc();
  return { ...base, ok: true, code: null, message: "Authorized", tx, receipt: receiptPda(rxKey, state.fillsUsed).toBase58(), simulatedOnly: false };
}
