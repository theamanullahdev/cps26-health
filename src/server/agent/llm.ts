import { mockComplete } from "./mockModel.ts";
export type ChatMsg =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };
export type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };

/** One OpenRouter chat completion with tools. Offline (no internet at the venue): a local stand-in. */
export async function complete(messages: ChatMsg[], tools: object[], toolChoice?: object) {
  if (process.env.OFFLINE === "1") return mockComplete(messages);
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENROUTER_MODEL || "openai/gpt-oss-120b", messages, tools, ...(toolChoice && { tool_choice: toolChoice }), temperature: 0.2, max_tokens: 600 }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`Model error ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data.choices[0].message as { content: string | null; tool_calls?: ToolCall[] };
}
