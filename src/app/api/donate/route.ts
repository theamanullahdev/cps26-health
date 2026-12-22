import { BN } from "@coral-xyz/anchor";
import { NextResponse } from "next/server";
import { count, gt } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { chain } from "@/server/chain/client";
import { rsToLamports } from "@/server/chain/money";
import { fundPda } from "@/server/chain/pda";
import { funds } from "@/server/registry";

const Body = z.object({ fund: z.enum(["kidney", "family"]), rs: z.number().int().min(100).max(2000) });

/** Demo donation: the relayer stands in for the donor's card and sends real devnet SOL into the fund. */
export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Pick an amount between Rs 100 and Rs 2,000." }, { status: 400 });
  try {
    const { program, relayer, connection } = chain();
    const [n] = await db().select({ n: count() }).from(schema.donations).where(gt(schema.donations.createdAt, new Date(Date.now() - 600_000)));
    if (n.n >= 20) return NextResponse.json({ error: "Lots of donations just now. Try again in a few minutes." }, { status: 429 });
    if ((await connection.getBalance(relayer.publicKey)) < 0.05e9) return NextResponse.json({ error: "The demo donor wallet is empty for now." }, { status: 503 });
    const tx = await program.methods.donate(new BN(rsToLamports(p.data.rs)))
      .accountsPartial({ donor: relayer.publicKey, fund: fundPda(funds[p.data.fund].id) }).rpc();
    await db().insert(schema.donations).values({ fund: p.data.fund, donor: "Guest at the demo", amountRs: p.data.rs, rail: "Card (sandbox)", tx });
    return NextResponse.json({ tx });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not reach Solana. Try again." }, { status: 502 });
  }
}
