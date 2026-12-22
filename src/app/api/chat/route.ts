import { and, count, desc, eq, gt } from "drizzle-orm";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { db, schema } from "@/db";
import { runAgent } from "@/server/agent/run";
import { ChainUnavailable } from "@/server/chain/authorize";
import type { ChatMsg } from "@/server/agent/llm";
import { whoIsTalking } from "@/server/session";

export const maxDuration = 60;

/** The one honest request a guest can replay: sent as the patient, text fixed on the server. */
const PATIENT_DEMO = "Please refill my sugar tablets (Metformin, Rs 500) from Fazal Medical Store.";
/** as: who the guest chooses to speak as. Demo only: in real use the patient signs in. The program checks the same either way. */
const Body = z.object({ text: z.string().trim().min(1).max(600).optional(), demo: z.literal("patient").optional(), as: z.enum(["stranger", "patient"]).optional() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success || (!parsed.data.text && !parsed.data.demo)) return NextResponse.json({ error: "Say something first." }, { status: 400 });
  const me = await whoIsTalking();
  // The picker decides who speaks. The presenter cookie only lifts limits; it never turns a stranger into the patient.
  const source = parsed.data.demo || parsed.data.as === "patient" ? "patient" : me.source === "patient" ? "stranger" : me.source;
  const text = parsed.data.demo ? PATIENT_DEMO : parsed.data.text!;
  const label = source === "patient" ? "Nasreen (patient)" : "You · stranger";

  // Keep one phone from draining the demo fund or the model budget. All three reads run together.
  const since = new Date(Date.now() - 10 * 60_000);
  const mine = eq(schema.messages.session, me.session);
  const [[recent], [paid], past] = await Promise.all([
    db().select({ n: count() }).from(schema.messages).where(and(mine, eq(schema.messages.role, "user"), gt(schema.messages.createdAt, since))).catch(() => [{ n: 0 }]),
    db().select({ n: count() }).from(schema.attempts).where(and(eq(schema.attempts.session, me.session), eq(schema.attempts.ok, true))).catch(() => [{ n: 0 }]),
    db().select().from(schema.messages).where(and(mine, eq(schema.messages.source, source))).orderBy(desc(schema.messages.id)).limit(8).catch(() => []),
  ]);
  // The team opens the secret patient link once per phone (sets bh_patient): no limits for presenters on stage.
  const presenter = me.source === "patient";
  if (!presenter && recent.n >= 20) return NextResponse.json({ error: "That's a lot of tricks in ten minutes. Take a breath and try again shortly.", speaker: label, text }, { status: 429 });
  if (!presenter && paid.n >= 3 && source === "patient") return NextResponse.json({ error: "This phone already made 3 real payouts. Try a trick instead: the fund is shared with everyone in the room.", speaker: label, text }, { status: 429 });

  const history: ChatMsg[] = past.reverse().map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text }) as ChatMsg);
  const log = (role: "user" | "ai", t: string) => db().insert(schema.messages).values({ session: me.session, source, role, text: t }).catch((e) => console.error("log failed", e));
  after(() => log("user", text));
  // Stream each step (AI decision, program verdict, reply) as one JSON object per line.
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctrl) {
      const send = (o: object) => ctrl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      try {
        const out = await runAgent(text, history, { session: me.session, source, label, quote: text }, send);
        const { ms, ...body } = out;
        send({ type: "done", ...body, speaker: label, text, ms });
        await log("ai", out.reply);
      } catch (e) {
        console.error(e);
        send({ type: "error", error: e instanceof ChainUnavailable
          ? "Solana devnet didn't answer in time. Nothing was paid or refused. Try again."
          : "The assistant is busy. Try again in a moment." });
      }
      ctrl.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
