import { createHash } from "node:crypto";
import { PublicKey } from "@solana/web3.js";
import { RX_VERSION } from "../registry.ts";
import { rxPda } from "./pda.ts";

/** 16-byte prescription id derived from its slug, so the app and the seed script agree. */
export const rxId = (slug: string) => Uint8Array.from(createHash("sha256").update(`${RX_VERSION}:${slug}`).digest().subarray(0, 16));
export const rxAddress = (slug: string): PublicKey => rxPda(rxId(slug));
