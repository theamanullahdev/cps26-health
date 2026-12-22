import { NextResponse } from "next/server";
import { liveBoard } from "@/server/live";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await liveBoard(), { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Board unavailable" }, { status: 503 });
  }
}
