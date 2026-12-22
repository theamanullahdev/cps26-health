import { AnchorProvider, Program, utils, type Wallet } from "@coral-xyz/anchor";
import { Connection, Keypair, Transaction, type VersionedTransaction } from "@solana/web3.js";
import idl from "../../chain/behest.json" with { type: "json" };
import type { Behest } from "./types.ts";

export const keyFrom = (secret: string | undefined, name: string) => {
  if (!secret) throw new Error(`${name} is not set`);
  return Keypair.fromSecretKey(utils.bytes.bs58.decode(secret));
};

/** Minimal signer for the relayer key (Anchor's NodeWallet is not in its ESM build). */
function walletFor(kp: Keypair): Wallet {
  const sign = <T extends Transaction | VersionedTransaction>(tx: T): T => {
    if (tx instanceof Transaction) tx.partialSign(kp); else tx.sign([kp]);
    return tx;
  };
  return { publicKey: kp.publicKey, payer: kp, signTransaction: async (tx) => sign(tx), signAllTransactions: async (txs) => txs.map(sign) };
}

let cached: { program: Program<Behest>; relayer: Keypair; connection: Connection } | null = null;

/** One program client per server instance, signed by the relayer key. */
export function chain() {
  if (cached) return cached;
  const connection = new Connection(process.env.SOLANA_RPC || "https://api.devnet.solana.com", "confirmed");
  const relayer = keyFrom(process.env.RELAYER_SECRET, "RELAYER_SECRET");
  const provider = new AnchorProvider(connection, walletFor(relayer), { commitment: "confirmed" });
  cached = { program: new Program(idl as Behest, provider), relayer, connection };
  return cached;
}
