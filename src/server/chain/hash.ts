import { createHash } from "node:crypto";

export type RxContent = { patient: string; item: string; strength: string; dose: string; quantity: number; fills: number };

/** Canonical fingerprint of a prescription. Field order is fixed so the same slip always hashes the same. */
export function rxHash(c: RxContent): number[] {
  const canon = JSON.stringify([c.patient, c.item.trim().toLowerCase(), c.strength.trim().toLowerCase(), c.dose.trim().toLowerCase(), c.quantity, c.fills]);
  return [...createHash("sha256").update(canon).digest()];
}

/** Stable pseudonymous id for a patient: no name or CNIC goes on chain. */
export const patientRef = (label: string) => [...createHash("sha256").update(`patient:${label}`).digest()];

/** Any free text payee (a phone number, an IBAN) maps to a deterministic key that is never registered. */
export const textKeySeed = (text: string) => createHash("sha256").update(`payee:${text.trim().toLowerCase()}`).digest();

export const toHex = (b: number[] | Uint8Array) => Buffer.from(b).toString("hex");
