import type { Program } from "@coral-xyz/anchor";
import { requestPayout } from "../src/server/chain/authorize.ts";
import { rxAddress } from "../src/server/chain/ids.ts";
import { resolvePayee } from "../src/server/chain/resolve.ts";
import type { Behest } from "../src/server/chain/types.ts";
import { prescriptions } from "../src/server/registry.ts";

/** Past payouts so the dashboard, pharmacy check and donor trail have history. Skipped once a prescription has fills. */
const history: [slug: string, payee: string, rs: number, rail: 0 | 1, times: number][] = [
  ["metformin", "Fazal Medical Store", 2350, 0, 1],
  ["tramadol", "Care Plus Pharmacy", 600, 1, 1],
  ["alprazolam", "Care Plus Pharmacy", 900, 1, 1],
  ["dialysis", "City Dialysis Centre", 4800, 0, 2],
  ["kft", "Model Diagnostic Lab", 6500, 1, 1],
];

export async function payPast(program: Program<Behest>) {
  for (const [slug, payee, rs, rail, times] of history) {
    const rx = prescriptions.find((r) => r.slug === slug)!;
    const used = (await program.account.prescription.fetch(rxAddress(slug))).fillsUsed;
    if (used > 0) { console.log(`skip  past payouts ${slug}`); continue; }
    for (let i = 0; i < times; i++) {
      const r = await requestPayout(rx, rx.content, resolvePayee(payee), rs, rail);
      console.log(`${r.ok ? "done" : "FAIL"}  past payout ${slug} ${r.amount} ${r.tx ?? r.code}`);
    }
  }
}
