import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySlip } from "@/server/verify";

const Body = z.object({
  slug: z.string().max(40),
  slip: z.object({ patient: z.string(), item: z.string(), strength: z.string(), dose: z.string(), quantity: z.number(), fills: z.number() }),
});

export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Bad slip" }, { status: 400 });
  try {
    return NextResponse.json(await verifySlip(p.data.slug, p.data.slip));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not reach Solana. Try again." }, { status: 502 });
  }
}
