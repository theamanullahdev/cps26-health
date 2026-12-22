import { count, gt } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/db";
import { ChainUnavailable } from "@/server/chain/authorize";
import { signRx } from "@/server/prescribe";

export const maxDuration = 60;

const Body = z.object({
  doctor: z.enum(["ayesha", "unknown"]),
  item: z.string().trim().min(2).max(40),
  strength: z.string().trim().min(1).max(20),
  dose: z.string().trim().min(2).max(60),
  quantity: z.number().int().min(1).max(500),
  fills: z.number().int().min(1).max(12),
  maxPerFillRs: z.number().int().min(100).max(5000),
});

export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Check the fields: every one is needed." }, { status: 400 });
  const [n] = await db().select({ n: count() }).from(schema.signedRx).where(gt(schema.signedRx.createdAt, new Date(Date.now() - 600_000))).catch(() => [{ n: 0 }]);
  if (n.n >= 15) return NextResponse.json({ error: "Lots of prescriptions just now. Try again in a few minutes." }, { status: 429 });
  const { doctor, maxPerFillRs, ...rest } = p.data;
  try {
    return NextResponse.json(await signRx(doctor, { patient: "nasreen", ...rest }, maxPerFillRs));
  } catch (e) {
    console.error(e);
    const error = e instanceof ChainUnavailable ? "Solana devnet didn't answer. Nothing was signed. Try again." : "Could not sign right now.";
    return NextResponse.json({ error }, { status: 503 });
  }
}
