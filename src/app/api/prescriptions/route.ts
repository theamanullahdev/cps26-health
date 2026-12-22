import { NextResponse } from "next/server";
import { rxList } from "@/server/rxList";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await rxList(), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not read Solana" }, { status: 503 });
  }
}
