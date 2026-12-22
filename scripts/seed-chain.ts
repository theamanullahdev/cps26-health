/**
 * One-off devnet setup: registry, doctors, payees, funds, prescriptions, donations and a few past payouts.
 * Safe to re-run: anything that already exists is skipped.
 * Run: node --env-file=.env.local --experimental-strip-types scripts/seed-chain.ts
 */
import { BN } from "@coral-xyz/anchor";
import { Keypair, PublicKey, SystemProgram } from "@solana/web3.js";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { chain, keyFrom } from "../src/server/chain/client.ts";
import { patientRef, rxHash } from "../src/server/chain/hash.ts";
import { rxId } from "../src/server/chain/ids.ts";
import { rsToLamports } from "../src/server/chain/money.ts";
import { configPda, doctorPda, fundPda, payeePda, rxPda } from "../src/server/chain/pda.ts";
import { doctors, funds, payees, prescriptions } from "../src/server/registry.ts";
import { payPast } from "./seed-payouts.ts";

const admin = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(readFileSync(process.env.ADMIN_KEYPAIR || `${homedir()}/.config/solana/id.json`, "utf8"))));
const { program, relayer, connection } = chain();
const exists = async (k: PublicKey) => (await connection.getAccountInfo(k)) !== null;
const asAdmin = { admin: admin.publicKey };
const step = async (label: string, skip: boolean, run: () => Promise<string>) => console.log(skip ? `skip  ${label}` : `done  ${label}  ${await run()}`);

await step("config", await exists(configPda()), () => program.methods.initialize(relayer.publicKey).accounts(asAdmin).signers([admin]).rpc());
for (const d of Object.values(doctors)) {
  const k = new PublicKey(d.key);
  await step(d.name, await exists(doctorPda(k)), () => program.methods.addDoctor(d.name).accounts({ ...asAdmin, doctorKey: k }).signers([admin]).rpc());
}
for (const p of Object.values(payees)) {
  const k = new PublicKey(p.key);
  await step(p.name, await exists(payeePda(k)), () => program.methods.addPayee(p.name, p.kind).accounts({ ...asAdmin, payeeKey: k }).signers([admin]).rpc());
}
for (const f of Object.values(funds)) {
  await step(f.name, await exists(fundPda(f.id)), () => program.methods.createFund(new BN(f.id), new BN(rsToLamports(f.capRs))).accounts(asAdmin).signers([admin]).rpc());
}
for (const rx of prescriptions) {
  const doctor = keyFrom(process.env[doctors[rx.doctor].env], doctors[rx.doctor].env);
  const id = rxId(rx.slug);
  await step(`rx ${rx.slug}`, await exists(rxPda(id)), () => program.methods
    .issuePrescription([...id], patientRef(rx.content.patient), rxHash(rx.content), rx.content.fills, new BN(rsToLamports(rx.maxPerFillRs)))
    .accounts({ doctor: doctor.publicKey, payer: relayer.publicKey, doctorRecord: doctorPda(doctor.publicKey) })
    .signers([doctor]).rpc());
}
const donate = (fund: number, rs: number) => program.methods.donate(new BN(rsToLamports(rs)))
  .accountsPartial({ donor: admin.publicKey, fund: fundPda(fund) }).signers([admin]).rpc();
const funded = async (id: number) => (await program.account.fund.fetch(fundPda(id))).totalIn.toNumber() > 0;
await step("donation: family fund Rs 30,000", await funded(1), () => donate(1, 30000));
const familyIn = (await program.account.fund.fetch(fundPda(1))).totalIn.toNumber();
await step("top up family fund Rs 30,000", familyIn >= 6e8, () => donate(1, 30000));
await step("donation: kidney fund Rs 25,000", await funded(2), () => donate(2, 25000));
const relayerSol = (await connection.getBalance(relayer.publicKey)) / 1e9;
await step("top up relayer", relayerSol > 0.2, async () => {
  const { Transaction } = await import("@solana/web3.js");
  const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: admin.publicKey, toPubkey: relayer.publicKey, lamports: 0.2e9 }));
  return connection.sendTransaction(tx, [admin]);
});
await payPast(program);
console.log("seeded");
