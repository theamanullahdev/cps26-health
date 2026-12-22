import { NextResponse } from "next/server";
import { connectorStatus } from "@/server/connector";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await connectorStatus(), { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Status unavailable" }, { status: 503 });
  }
}
