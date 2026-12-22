import { BN } from "@coral-xyz/anchor";
import { Keypair } from "@solana/web3.js";
import { randomBytes } from "node:crypto";
import { db, schema } from "../db/index.ts";
import { ChainUnavailable, programError } from "./chain/authorize.ts";
import { chain, keyFrom } from "./chain/client.ts";
import { patientRef, rxHash, type RxContent } from "./chain/hash.ts";
import { rxId } from "./chain/ids.ts";
import { rsToLamports } from "./chain/money.ts";
import { doctorPda, rxPda } from "./chain/pda.ts";
import { doctors } from "./registry.ts";
import { clearLiveRxs } from "./signed.ts";

export type SignResult = { ok: true; slug: string; account: string; tx: string } | { ok: false; code: string; msg: string };

/**
 * A doctor signs a prescription. "ayesha" uses her verified key (held server-side for the demo);
 * "unknown" signs with a fresh key that was never registered, so the program refuses it.
 */
export async function signRx(who: "ayesha" | "unknown", content: RxContent, maxPerFillRs: number): Promise<SignResult> {
  const { program, relayer, connection } = chain();
  const doctor = who === "ayesha" ? keyFrom(process.env[doctors.ayesha.env], doctors.ayesha.env) : Keypair.generate();
  const slug = `live-${randomBytes(4).toString("hex")}`;
  const id = rxId(slug);
  const build = program.methods
    .issuePrescription([...id], patientRef(content.patient), rxHash(content), content.fills, new BN(rsToLamports(maxPerFillRs)))
    .accounts({ doctor: doctor.publicKey, payer: relayer.publicKey, doctorRecord: doctorPda(doctor.publicKey) })
    .signers([doctor]);
  // Dry run first (free). Unsigned simulation: Anchor's own simulate fails signature checks with a second signer.
  const sim = await (async () => {
    const t = await build.transaction();
    t.feePayer = relayer.publicKey;
    t.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    return (await connection.simulateTransaction(t)).value;
  })().catch((e) => { throw new ChainUnavailable(String(e)); });
  if (sim.err) {
    const err = programError(sim.logs ?? []);
    if (err) return { ok: false, code: err.code, msg: err.msg };
    throw new ChainUnavailable(JSON.stringify(sim.err));
  }
  const tx = await build.rpc().catch((e) => { throw new ChainUnavailable(String(e)); });
  await db().insert(schema.signedRx).values({ slug, doctor: who, content, maxPerFillRs, tx });
  clearLiveRxs();
  return { ok: true, slug, account: rxPda(id).toBase58(), tx };
}
