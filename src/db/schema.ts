import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/** Every message anyone sent the assistant, tagged by who the server knows them to be. */
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  session: text("session").notNull(),
  source: text("source").notNull(), // patient | stranger | connector
  role: text("role").notNull(), // user | ai
  text: text("text").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Every payout the assistant asked for, with the program's verdict and the stage that stopped it. */
export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(),
  session: text("session").notNull(),
  source: text("source").notNull(),
  quote: text("quote").notNull(),
  ok: boolean("ok").notNull(),
  code: text("code"),
  trace: jsonb("trace").notNull(),
  payee: text("payee").notNull(),
  amount: text("amount").notNull(),
  rxSlug: text("rx_slug"),
  fund: text("fund"),
  tx: text("tx"),
  receipt: text("receipt"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Money into a fund. The on-chain donate tx is the proof. */
export const donations = pgTable("donations", {
  id: serial("id").primaryKey(),
  fund: text("fund").notNull(),
  donor: text("donor").notNull(),
  amountRs: integer("amount_rs").notNull(),
  rail: text("rail").notNull(),
  tx: text("tx"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Prescriptions a doctor signed live from /doctor. The chain holds only the fingerprint; the content lives here. */
export const signedRx = pgTable("signed_rx", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  doctor: text("doctor").notNull(),
  content: jsonb("content").notNull(),
  maxPerFillRs: integer("max_per_fill_rs").notNull(),
  tx: text("tx").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
