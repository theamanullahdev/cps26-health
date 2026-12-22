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

/** Thrown for network or RPC trouble, so the app never shows a refusal the program did not make. */
export class ChainUnavailable extends Error {}

export const PROGRAM_ERRORS = ["PayeeNotVerified", "NotOnPrescription", "AlreadyDispensed", "OverLimit", "FundEmpty", "NotRelayer", "DoctorNotVerified"];

/** Only a named Behest error counts as a refusal. Anything else is infrastructure. */
export const programError = (logs: string[] | undefined) => {
  const line = (logs ?? []).find((l) => l.includes("Error Code:"));
  const code = line && /Error Code: (\w+)/.exec(line)?.[1];
  if (!code || !PROGRAM_ERRORS.includes(code)) return null;
  return { code, msg: /Error Message: (.+?)\.?$/.exec(line!)?.[1] ?? code };
};
export const logsOf = (e: unknown) => (e as { simulationResponse?: { logs?: string[] } }).simulationResponse?.logs ?? (e as { logs?: string[] }).logs;

/** Ask the Behest program to authorize a payout. Refusals are simulated (free); approvals are sent. */
export async function requestPayout(rx: RxDef, content: RxContent, payee: PayeeTarget, amountRs: number, rail: 0 | 1, dryRun = false): Promise<ChainResult> {
  try {
    return await attempt(rx, content, payee, amountRs, rail, dryRun);
  } catch (e) {
    // Two requests for the same prescription at once both aim at the same receipt slot; retry once on the next fill.
    if (/already in use/i.test(String((e as Error).message) + (logsOf(e) ?? []).join(" "))) return attempt(rx, content, payee, amountRs, rail, dryRun);
    throw e;
  }
}

/** dryRun: only ask the program what it would decide (used when the AI itself refused); never sends. */
async function attempt(rx: RxDef, content: RxContent, payee: PayeeTarget, amountRs: number, rail: 0 | 1, dryRun: boolean): Promise<ChainResult> {
  const { program, relayer } = chain();
  const rxKey = rxAddress(rx.slug);
  const state = await program.account.prescription.fetch(rxKey).catch((e) => { throw new ChainUnavailable(String(e)); });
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
    const refusal = programError(logsOf(e));
    if (!refusal) {
      if (/already in use/i.test((logsOf(e) ?? []).join(" "))) throw e;
      throw new ChainUnavailable(String((e as Error).message ?? e));
    }
    return { ...base, ok: false, code: refusal.code, message: refusal.msg, tx: null, receipt: null, simulatedOnly: true };
  }
  if (dryRun) return { ...base, ok: true, code: null, message: "Would be authorized", tx: null, receipt: null, simulatedOnly: true };
  let tx: string;
  try {
    tx = await call.rpc();
  } catch (e) {
    // State can change between simulate and send (another judge took the last fill).
    const refusal = programError(logsOf(e));
    if (refusal) return { ...base, ok: false, code: refusal.code, message: refusal.msg, tx: null, receipt: null, simulatedOnly: false };
    if (/already in use/i.test((logsOf(e) ?? []).join(" "))) throw e;
    throw new ChainUnavailable(String((e as Error).message ?? e));
  }
  return { ...base, ok: true, code: null, message: "Authorized", tx, receipt: receiptPda(rxKey, state.fillsUsed).toBase58(), simulatedOnly: false };
}
