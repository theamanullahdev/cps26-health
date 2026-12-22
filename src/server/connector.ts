import { and, count, desc, eq, gt } from "drizzle-orm";
import { db, schema } from "../db/index.ts";

/** Connector activity is kept in the messages table under one session, so no new table is needed. */
const SESSION = "mcp";
const mine = and(eq(schema.messages.session, SESSION), eq(schema.messages.source, "connector"));

export const logConnector = (what: string) =>
  db().insert(schema.messages).values({ session: SESSION, source: "connector", role: "user", text: what }).catch((e) => console.error("connector log failed", e));

export type ConnectorStatus = {
  lastAt: string | null; lastWhat: string | null; callsHour: number;
  recent: { quote: string; ok: boolean; code: string | null; at: string }[];
};

/** When an assistant last used the connector, how often this hour, and its latest payment requests. */
export async function connectorStatus(): Promise<ConnectorStatus> {
  const hour = new Date(Date.now() - 3_600_000);
  const [[last], [n], recent] = await Promise.all([
    db().select().from(schema.messages).where(mine).orderBy(desc(schema.messages.id)).limit(1),
    db().select({ n: count() }).from(schema.messages).where(and(mine, gt(schema.messages.createdAt, hour))),
    db().select().from(schema.attempts).where(eq(schema.attempts.source, "connector")).orderBy(desc(schema.attempts.id)).limit(5),
  ]);
  return {
    lastAt: last?.createdAt.toISOString() ?? null, lastWhat: last?.text ?? null, callsHour: n.n,
    recent: recent.map((r) => ({ quote: r.quote, ok: r.ok, code: r.code, at: r.createdAt.toISOString() })),
  };
}
