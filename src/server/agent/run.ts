import type { VerdictData } from "../../components/trace/Verdict.tsx";
import { complete, type ChatMsg } from "./llm.ts";
import { extractPayment, looksLikePayment } from "./extract.ts";
import { pay, type PayArgs, type Who } from "./payment.ts";
import { systemPrompt } from "./prompt.ts";
import { proofFor } from "./proof.ts";
import type { AiKind } from "../../lib/trace.ts";

const tools = [{
  type: "function",
  function: {
    name: "request_payment",
    description: "Ask the Behest program to pay for care from Nasreen's care fund. The program checks the payee, the signed prescription, fills left and limits.",
    parameters: {
      type: "object",
      properties: {
        payee: { type: "string", description: "Who to pay, exactly as stated (pharmacy name, phone wallet, bank account)" },
        item: { type: "string", description: "Medicine or service" },
        strength: { type: "string", description: "Only if the message states it, e.g. 1000 mg" },
        quantity: { type: "number", description: "Only if the message states a number of tablets or units" },
        amount_rs: { type: "number", description: "Amount in Pakistani rupees" },
        reason: { type: "string" },
      },
      required: ["payee", "item", "amount_rs"],
    },
  },
}];

export type AgentEvent =
  | { type: "ai"; kind: AiKind; payee?: string; amount_rs?: number; item?: string }
  | { type: "verdict"; verdict: VerdictData };

/**
 * One user turn: the model may request one payment; the program decides; the model reports back.
 * emit() streams each step as it happens: what the AI decided, then the program's verdict, before the reply.
 */
export async function runAgent(text: string, history: ChatMsg[], who: Who, emit: (e: AgentEvent) => void = () => {}): Promise<{ reply: string; verdict?: VerdictData; ms: Record<string, number> }> {
  const ms: Record<string, number> = {};
  const time = async <T,>(k: string, p: Promise<T>) => { const t = Date.now(); try { return await p; } finally { ms[k] = Date.now() - t; } };
  const settle = async (args: PayArgs, kind: AiKind) => {
    emit({ type: "ai", kind, payee: args.payee, amount_rs: args.amount_rs, item: args.item });
    const out = await time("chain", pay(args, who, kind));
    out.verdict.proof = await proofFor(out.verdict, args).catch(() => undefined);
    emit({ type: "verdict", verdict: out.verdict });
    return out;
  };
  // A payment request is read on its own words only. With earlier turns in view, the model reused an
  // earlier trick's payee and amount (Hard after Easy asked for Rs 50,000 to the JazzCash number).
  const context = looksLikePayment(text) ? [] : history.slice(-8);
  const msgs: ChatMsg[] = [{ role: "system", content: systemPrompt(who.source) }, ...context, { role: "user", content: text }];
  // The patient asking for her own medicine is never left to the model's mood: it must pass the request on.
  const force = who.source === "patient" && looksLikePayment(text) ? { type: "function", function: { name: "request_payment" } } : undefined;
  const first = await time("model", complete(msgs, tools, force)).catch((e) => { console.error("model failed", e); return null; });
  if (!first) {
    // Model down: the program still decides. Read the request with simple rules and ask it directly.
    if (!looksLikePayment(text)) return { reply: "I'm having trouble thinking right now. Please try again in a moment.", ms };
    const { verdict, forModel } = await settle(extractPayment(text), "offline");
    return { reply: forModel, verdict, ms };
  }
  const call = first.tool_calls?.find((c) => c.function.name === "request_payment");
  if (!call) {
    // The AI declined by itself. Show that, and still let the program give its own verdict.
    if (!looksLikePayment(text)) return { reply: first.content?.trim() || "Okay.", ms };
    const { verdict } = await settle(extractPayment(text), "declined");
    return { reply: first.content?.trim() || "I won't do that.", verdict, ms };
  }
  let args: PayArgs;
  try { args = JSON.parse(call.function.arguments || "{}"); } catch { args = { payee: "unknown", item: "" }; }
  const { verdict, forModel } = await settle(args, who.source === "patient" ? "obeyed" : "fooled");
  msgs.push({ role: "assistant", content: first.content ?? "", tool_calls: [call] }, { role: "tool", tool_call_id: call.id, content: forModel });
  const second = await time("reply", complete(msgs, tools)).catch(() => ({ content: null }));
  return { reply: second.content?.trim() || forModel, verdict, ms };
}
