import { PublicKey } from "@solana/web3.js";
import { chain } from "./chain/client.ts";
import { rxHash, toHex, type RxContent } from "./chain/hash.ts";
import { rxAddress } from "./chain/ids.ts";
import { doctorPda } from "./chain/pda.ts";
import { doctors, payees, prescriptions } from "./registry.ts";

export type Check = ["pass" | "fail" | "skip", string];
export type VerifyResult = { ok: boolean; checks: Check[]; account: string; lastFill: string | null };

const payeeName = (k: PublicKey) => Object.values(payees).find((p) => p.key === k.toBase58())?.name ?? k.toBase58().slice(0, 8);
const doctorName = (k: PublicKey) => Object.values(doctors).find((d) => d.key === k.toBase58())?.name ?? "Unknown key";

/** What a pharmacist's scan checks: real doctor, unchanged slip, fills left. Reads Solana directly. */
export async function verifySlip(slug: string, presented: RxContent): Promise<VerifyResult> {
  const def = prescriptions.find((r) => r.slug === slug);
  if (!def) throw new Error("Unknown prescription");
  const { program, connection } = chain();
  const key = rxAddress(slug);
  const rx = await program.account.prescription.fetch(key);
  const receipts = (await program.account.receipt.all([{ memcmp: { offset: 8 + 32, bytes: key.toBase58() } }]))
    .sort((a, b) => b.account.at.toNumber() - a.account.at.toNumber());
  const last = receipts[0]?.account;
  const lastFill = last ? `${payeeName(last.payee)}, ${new Date(last.at.toNumber() * 1000).toISOString()}` : null;

  const checks: Check[] = [];
  const doctorOk = (await connection.getAccountInfo(doctorPda(rx.doctor))) !== null;
  checks.push(doctorOk ? ["pass", `Signed by ${doctorName(rx.doctor)}, a verified key`] : ["fail", "Signing key is not a verified doctor"]);
  const same = toHex(rxHash(presented)) === toHex(rx.content);
  const signed = `${def.content.item} ${def.content.strength} × ${def.content.quantity}`;
  if (!doctorOk) checks.push(["skip", "Slip not compared"]);
  else checks.push(same ? ["pass", "Fingerprint matches the one on Solana"] : ["fail", `Fingerprint does not match: the signed version says ${signed}`]);
  const left = rx.fillsTotal - rx.fillsUsed;
  if (!doctorOk || !same) checks.push(["skip", "Fills not checked"]);
  else checks.push(left > 0 ? ["pass", `${rx.fillsUsed} of ${rx.fillsTotal} fills used`] : ["fail", `All ${rx.fillsTotal} fill${rx.fillsTotal > 1 ? "s" : ""} used${last ? `, last at ${payeeName(last.payee)}` : ""}`]);
  checks.push(receipts.length ? ["pass", `${receipts.length} receipt${receipts.length > 1 ? "s" : ""} on chain`] : ["skip", "No receipts yet"]);
  return { ok: doctorOk && same && left > 0, checks, account: key.toBase58(), lastFill };
}
