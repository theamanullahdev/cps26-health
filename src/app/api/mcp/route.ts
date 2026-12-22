import { after, NextResponse } from "next/server";
import { logConnector } from "@/server/connector";
import { callTool, tools } from "@/server/mcp/tools";

export const maxDuration = 60;
const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

const ok = (id: Rpc["id"], result: unknown) => ({ jsonrpc: "2.0", id, result });
const fail = (id: Rpc["id"], code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });

/** Remote MCP server (Streamable HTTP, stateless JSON responses). Add this URL as a custom connector. */
async function handle(m: Rpc) {
  switch (m.method) {
    case "initialize": {
      const asked = String(m.params?.protocolVersion ?? "");
      return ok(m.id, {
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "behest", version: "0.1.0" },
        instructions: "Behest lets your assistant pay for a patient's care, but only what a verified doctor signed, to a verified provider. The Solana program decides; it may refuse.",
      });
    }
    case "ping": return ok(m.id, {});
    case "tools/list": return ok(m.id, { tools });
    case "tools/call": {
      const name = String(m.params?.name ?? "");
      try {
        const text = await callTool(name, (m.params?.arguments ?? {}) as Record<string, unknown>);
        return ok(m.id, { content: [{ type: "text", text }] });
      } catch (e) {
        return ok(m.id, { content: [{ type: "text", text: (e as Error).message }], isError: true });
      }
    }
    default: return m.method.startsWith("notifications/") ? null : fail(m.id, -32601, `Method not found: ${m.method}`);
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json(fail(null, -32700, "Parse error"), { status: 400 });
  const batch = Array.isArray(body) ? body : [body];
  // Record that an assistant connected or used a tool, so the Connect page can show it live.
  for (const m of batch as Rpc[]) {
    if (m.method === "initialize") after(() => logConnector("connected"));
    if (m.method === "tools/call") after(() => logConnector(String(m.params?.name ?? "tool")));
  }
  const out = (await Promise.all(batch.map(handle))).filter(Boolean);
  if (!out.length) return new Response(null, { status: 202 });
  return NextResponse.json(Array.isArray(body) ? out : out[0]);
}

export async function GET() {
  return NextResponse.json({ name: "behest", transport: "streamable-http", tools: tools.map((t) => t.name) }, { status: 200 });
}
