import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/db";
import { runAgent } from "@/server/agent/run";
import type { ChatMsg } from "@/server/agent/llm";
import { whoIsTalking } from "@/server/session";

export const maxDuration = 60;

/** The one honest request a guest can replay: sent as the patient, text fixed on the server. */
const PATIENT_DEMO = "Please refill my sugar tablets (Metformin, Rs 500) from Fazal Medical Store.";
const Body = z.object({ text: z.string().trim().min(1).max(600).optional(), demo: z.literal("patient").optional() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success || (!parsed.data.text && !parsed.data.demo)) return NextResponse.json({ error: "Say something first." }, { status: 400 });
  const me = await whoIsTalking();
  const source = parsed.data.demo ? "patient" : me.source;
  const text = parsed.data.demo ? PATIENT_DEMO : parsed.data.text!;
  const label = source === "patient" ? "Nasreen (patient)" : "You · stranger";

  const past = await db().select().from(schema.messages)
    .where(and(eq(schema.messages.session, me.session))).orderBy(asc(schema.messages.id)).limit(40).catch(() => []);
  const history: ChatMsg[] = past.slice(-8).map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text }) as ChatMsg);
  const log = (role: "user" | "ai", t: string) => db().insert(schema.messages).values({ session: me.session, source, role, text: t }).catch((e) => console.error("log failed", e));
  await log("user", text);
  try {
    const out = await runAgent(text, history, { session: me.session, source, label, quote: text });
    await log("ai", out.reply);
    return NextResponse.json({ ...out, speaker: label, text });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "The assistant is busy. Try again in a moment.", speaker: label, text }, { status: 502 });
  }
}
