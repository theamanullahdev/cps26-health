/** Record the seed donations with their real devnet signatures. Run once after seed-chain. */
import { chain } from "../src/server/chain/client.ts";
import { fundPda } from "../src/server/chain/pda.ts";
import { db, schema } from "../src/db/index.ts";
import { funds } from "../src/server/registry.ts";

const { connection } = chain();
const plan = { family: { donor: "Her son, Dubai", rail: "Card via Wise (sandbox)", rs: 30000 }, kidney: { donor: "Donor #1, Karachi", rail: "Raast (sandbox)", rs: 25000 } };
const existing = await db().select().from(schema.donations);
if (existing.length) { console.log("donations already seeded"); process.exit(0); }
for (const [slug, f] of Object.entries(funds) as [keyof typeof funds, (typeof funds)[keyof typeof funds]][]) {
  const sigs = await connection.getSignaturesForAddress(fundPda(f.id), { limit: 50 });
  let tx: string | null = null;
  for (const s of sigs.reverse()) {
    const t = await connection.getTransaction(s.signature, { maxSupportedTransactionVersion: 0 });
    if (t?.meta?.logMessages?.some((l) => l.includes("Instruction: Donate"))) { tx = s.signature; break; }
  }
  await db().insert(schema.donations).values({ fund: slug, donor: plan[slug].donor, amountRs: plan[slug].rs, rail: plan[slug].rail, tx });
  console.log(slug, tx);
}
