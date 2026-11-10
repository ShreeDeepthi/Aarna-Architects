import { neon } from "@neondatabase/serverless";
import { desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/** Private lead store (Neon Postgres). Leads are never written to any file or log. See drizzle/0000_leads.sql. */
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  projectType: text("project_type").notNull(),
  location: text("location").notNull(),
  timeline: text("timeline").notNull().default(""),
  message: text("message").notNull(),
  /** SHA-256(ip + salt): enough for abuse triage without storing the raw address. */
  ipHash: text("ip_hash").notNull(),
});

export type NewLead = typeof leads.$inferInsert;

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);
const db = () => drizzle(neon(process.env.DATABASE_URL!));

export const insertLead = async (lead: NewLead) => {
  await db().insert(leads).values(lead);
};
export const listLeads = () => db().select().from(leads).orderBy(desc(leads.createdAt)).limit(1000);
