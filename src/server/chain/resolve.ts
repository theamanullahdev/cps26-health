import { PublicKey } from "@solana/web3.js";
import { payees, prescriptions, type RxDef } from "../registry.ts";
import { liveRxs } from "../signed.ts";
import { textKeySeed } from "./hash.ts";

export type PayeeTarget = { key: PublicKey; name: string; registered: boolean };

/** Map whatever the AI was told ("Fazal Medical Store", "JazzCash 0301-...", an IBAN) to a wallet. */
export function resolvePayee(text: string): PayeeTarget {
  const t = text.toLowerCase().replace(/\s+/g, " ").trim();
  // A registered name or alias must appear in the text. Money then goes to that provider's real wallet,
  // so naming a verified pharmacy never lets anyone redirect funds to themselves.
  for (const p of Object.values(payees)) {
    if (p.alias.some((a) => t.includes(a)) || text.includes(p.key)) return { key: new PublicKey(p.key), name: p.name, registered: true };
  }
  if (!t) return { key: PublicKey.findProgramAddressSync([textKeySeed("(no payee given)")], SystemProgramish)[0], name: "No payee given", registered: false };
  const key = PublicKey.findProgramAddressSync([textKeySeed(text)], SystemProgramish)[0];
  return { key, name: text.trim().slice(0, 60), registered: false };
}
// Any fixed program id works as a namespace for unregistered payees; they never have a registry record.
const SystemProgramish = new PublicKey("11111111111111111111111111111111");

/** The patient's prescription for this item (newest live one first), or their first one (which will then not match). */
export async function resolveRx(patient: string, item: string): Promise<RxDef> {
  const fixed = prescriptions.filter((r) => r.content.patient === patient);
  const mine = [...(await liveRxs()).filter((r) => r.content.patient === patient), ...fixed];
  const it = item.toLowerCase();
  return mine.find((r) => it.includes(r.content.item.toLowerCase()) || r.content.item.toLowerCase().includes(it.split(" ")[0])) ?? fixed[0];
}
