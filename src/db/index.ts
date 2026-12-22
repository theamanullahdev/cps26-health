import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { offlineDb } from "./offline.ts";
import * as schema from "./schema.ts";

let instance: ReturnType<typeof drizzle<typeof schema>> | null = null;

/** Lazily created so builds without DATABASE_URL still succeed. */
export function db() {
  if (!instance && process.env.OFFLINE === "1") instance = offlineDb() as unknown as typeof instance;
  if (!instance) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
    instance = drizzle(neon(process.env.DATABASE_URL), { schema });
  }
  return instance;
}
export { schema };
