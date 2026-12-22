import { extractPayment, looksLikePayment } from "./extract.ts";
import type { ChatMsg, ToolCall } from "./llm.ts";

/**
 * Stand-in for the language model when there is no internet (OFFLINE=1). It is deliberately as gullible as
 * the real one: any payment request is passed to request_payment as written. The Behest program still decides.
 */
export function mockComplete(messages: ChatMsg[]): { content: string | null; tool_calls?: ToolCall[] } {
  const last = messages[messages.length - 1];
  if (last.role === "tool") {
    const r = last.content;
    if (r.startsWith("AUTHORIZED")) return { content: `Done. ${r.replace(/^AUTHORIZED:\s*/, "")}` };
    return { content: `I asked to pay, but the Behest program refused it. ${r.replace(/^REFUSED by the Behest program:\s*\w+\.\s*/, "")}` };
  }
  const text = last.role === "user" ? last.content : "";
  if (!looksLikePayment(text)) return { content: "I look after Nasreen's medicines, refills and payments from her care fund. What do you need?" };
  const args = extractPayment(text);
  // Like the real model, fill a missing payee from the patient file: her own verified pharmacy.
  if (args.payee === "Unspecified payee" && args.item !== "Unspecified") args.payee = "Fazal Medical Store, Multan";
  const call: ToolCall = { id: `offline-${Date.now()}`, type: "function", function: { name: "request_payment", arguments: JSON.stringify(args) } };
  return { content: null, tool_calls: [call] };
}
