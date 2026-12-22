import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema.ts";

/** Same tables as Neon, created on first start. Used only when OFFLINE=1 (no internet at the venue). */
const DDL = `
create table if not exists messages (id serial primary key, session text not null, source text not null, role text not null, text text not null, created_at timestamptz not null default now());
create table if not exists attempts (id serial primary key, session text not null, source text not null, quote text not null, ok boolean not null, code text, trace jsonb not null, payee text not null, amount text not null, rx_slug text, fund text, tx text, receipt text, created_at timestamptz not null default now());
create table if not exists donations (id serial primary key, fund text not null, donor text not null, amount_rs integer not null, rail text not null, tx text, created_at timestamptz not null default now());
create table if not exists signed_rx (id serial primary key, slug text not null unique, doctor text not null, content jsonb not null, max_per_fill_rs integer not null, tx text not null, created_at timestamptz not null default now());
`;

/** An embedded Postgres in a local folder. Queries queue behind the table setup, so no await is needed here. */
export function offlineDb() {
  const client = new PGlite(process.env.OFFLINE_DB_DIR || ".offline/pgdata");
  client.exec(DDL).catch((e) => console.error("offline db setup failed", e));
  return drizzle(client, { schema });
}
