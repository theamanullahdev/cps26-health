import { NextResponse } from "next/server";

/** Team's secret link: marks this browser as Nasreen and lifts the demo limits (for presenters), then opens the chat. */
export async function GET(req: Request, { params }: { params: Promise<{ secret: string }> }) {
  const { secret } = await params;
  const res = NextResponse.redirect(new URL("/try", req.url));
  if (process.env.PATIENT_SECRET && secret === process.env.PATIENT_SECRET) {
    res.cookies.set("bh_patient", secret, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
  }
  return res;
}
