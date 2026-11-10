-- Apply once to the Neon database (Neon console SQL editor, or psql). Not applied automatically.
CREATE TABLE IF NOT EXISTS "leads" (
  "id" serial PRIMARY KEY NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text NOT NULL,
  "project_type" text NOT NULL,
  "location" text NOT NULL,
  "timeline" text DEFAULT '' NOT NULL,
  "message" text NOT NULL,
  "ip_hash" text NOT NULL
);
CREATE INDEX IF NOT EXISTS "leads_created_at_idx" ON "leads" ("created_at" DESC);
