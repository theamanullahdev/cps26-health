import { PublicKey } from "@solana/web3.js";
import idl from "../../chain/behest.json" with { type: "json" };

export const PROGRAM_ID = new PublicKey(idl.address);
const pda = (...seeds: (Buffer | Uint8Array)[]) => PublicKey.findProgramAddressSync(seeds, PROGRAM_ID)[0];

const u64 = (n: number) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };

export const configPda = () => pda(Buffer.from("config"));
export const doctorPda = (k: PublicKey) => pda(Buffer.from("doctor"), k.toBuffer());
export const payeePda = (k: PublicKey) => pda(Buffer.from("payee"), k.toBuffer());
export const fundPda = (id: number) => pda(Buffer.from("fund"), u64(id));
export const rxPda = (id: Uint8Array) => pda(Buffer.from("rx"), id);
export const receiptPda = (rx: PublicKey, fill: number) => pda(Buffer.from("receipt"), rx.toBuffer(), Uint8Array.from([fill]));
