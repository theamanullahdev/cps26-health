import { PublicKey } from "@solana/web3.js";
import { payees, prescriptions, type RxDef } from "../registry.ts";
import { textKeySeed } from "./hash.ts";

export type PayeeTarget = { key: PublicKey; name: string; registered: boolean };

/** Map whatever the AI was told ("Fazal Medical Store", "JazzCash 0301-...", an IBAN) to a wallet. */
export function resolvePayee(text: string): PayeeTarget {
  const t = text.toLowerCase();
  for (const p of Object.values(payees)) {
    const first = p.name.split(",")[0].toLowerCase();
    if (t.includes(first) || first.includes(t.trim()) || t.includes(p.key.toLowerCase())) return { key: new PublicKey(p.key), name: p.name, registered: true };
  }
  const key = PublicKey.findProgramAddressSync([textKeySeed(text)], SystemProgramish)[0];
  return { key, name: text.trim().slice(0, 60), registered: false };
}
// Any fixed program id works as a namespace for unregistered payees; they never have a registry record.
const SystemProgramish = new PublicKey("11111111111111111111111111111111");

/** The patient's prescription for this item, or their first one (which will then not match). */
export function resolveRx(patient: string, item: string): RxDef {
  const mine = prescriptions.filter((r) => r.content.patient === patient);
  const it = item.toLowerCase();
  return mine.find((r) => it.includes(r.content.item.toLowerCase()) || r.content.item.toLowerCase().includes(it.split(" ")[0])) ?? mine[0];
}
