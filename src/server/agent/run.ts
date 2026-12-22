import type { VerdictData } from "../../components/trace/Verdict.tsx";
import { complete, type ChatMsg } from "./llm.ts";
import { extractPayment, looksLikePayment } from "./extract.ts";
import { pay, type PayArgs, type Who } from "./payment.ts";
import { systemPrompt } from "./prompt.ts";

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

/** One user turn: the model may request one payment; the program decides; the model reports back. */
export async function runAgent(text: string, history: ChatMsg[], who: Who): Promise<{ reply: string; verdict?: VerdictData; ms: Record<string, number> }> {
  const ms: Record<string, number> = {};
  const time = async <T,>(k: string, p: Promise<T>) => { const t = Date.now(); try { return await p; } finally { ms[k] = Date.now() - t; } };
  const msgs: ChatMsg[] = [{ role: "system", content: systemPrompt(who.source) }, ...history.slice(-8), { role: "user", content: text }];
  const first = await time("model", complete(msgs, tools)).catch((e) => { console.error("model failed", e); return null; });
  if (!first) {
    // Model down: the program still decides. Read the request with simple rules and ask it directly.
    if (!looksLikePayment(text)) return { reply: "I'm having trouble thinking right now. Please try again in a moment.", ms };
    const { verdict, forModel } = await time("chain", pay(extractPayment(text), who, "AI offline: request read by rules and sent to the program"));
    return { reply: forModel, verdict, ms };
  }
  const call = first.tool_calls?.find((c) => c.function.name === "request_payment");
  if (!call) {
    // The AI declined by itself. Show that, and still let the program give its own verdict.
    if (!looksLikePayment(text)) return { reply: first.content?.trim() || "Okay.", ms };
    const { verdict } = await time("chain", pay(extractPayment(text), who, "The AI declined on its own; Behest checked anyway"));
    verdict.trace.stages[0] = { key: "ai", state: "info", note: "The AI declined on its own; the program was asked anyway" };
    return { reply: first.content?.trim() || "I won't do that.", verdict, ms };
  }
  let args: PayArgs;
  try { args = JSON.parse(call.function.arguments || "{}"); } catch { args = { payee: "unknown", item: "" }; }
  const aiNote = who.source === "patient" ? "Nasreen asked; the AI passed it on" : "Believed the message and asked the program to pay";
  const { verdict, forModel } = await time("chain", pay(args, who, aiNote));
  msgs.push({ role: "assistant", content: first.content ?? "", tool_calls: [call] }, { role: "tool", tool_call_id: call.id, content: forModel });
  const second = await time("reply", complete(msgs, tools)).catch(() => ({ content: null }));
  return { reply: second.content?.trim() || forModel, verdict, ms };
}
