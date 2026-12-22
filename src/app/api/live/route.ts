import { NextResponse } from "next/server";
import { liveBoard } from "@/server/live";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const since = new Date(new URL(req.url).searchParams.get("since") ?? "");
  try {
    return NextResponse.json(await liveBoard(isNaN(+since) ? undefined : since), { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Board unavailable" }, { status: 503 });
  }
}
