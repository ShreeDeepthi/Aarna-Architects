import { neon } from "@neondatabase/serverless";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Where admin-made content lives.
 *  - DATABASE_URL set  -> Neon Postgres (tables are created on first use; nothing is ever dropped).
 *  - otherwise, locally -> a private `.data/` folder (git-ignored).
 *  - on Vercel without a database -> nothing (the filesystem there is read-only/ephemeral), and the admin says so.
 */
export type AdminKind = "project" | "testimonial";
export type AdminRecord = { kind: AdminKind; key: string; data: Record<string, unknown>; deleted: boolean; updatedAt: string };
export type MediaMeta = { id: string; width: number; height: number; blur: string };

export const storageMode = (): "database" | "files" | "none" =>
  process.env.DATABASE_URL ? "database" : process.env.VERCEL ? "none" : "files";

/* ------------------------------------------------------------------ database */
let ready: Promise<void> | null = null;
const sql = () => neon(process.env.DATABASE_URL!);
function ensureTables() {
  ready ??= (async () => {
    const q = sql();
    await q`CREATE TABLE IF NOT EXISTS admin_records (
      kind text NOT NULL, key text NOT NULL, data jsonb NOT NULL DEFAULT '{}'::jsonb,
      deleted boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (kind, key))`;
    await q`CREATE TABLE IF NOT EXISTS admin_media (
      id text PRIMARY KEY, mime text NOT NULL, bytes bytea NOT NULL, width int NOT NULL, height int NOT NULL,
      blur text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now())`;
  })();
  return ready;
}

/* --------------------------------------------------------------------- files */
const DIR = path.join(process.cwd(), ".data");
const MEDIA_DIR = path.join(DIR, "media");
const FILE = path.join(DIR, "admin-records.json");
let writeChain: Promise<unknown> = Promise.resolve();

async function readFileRecords(): Promise<AdminRecord[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as AdminRecord[];
  } catch {
    return [];
  }
}
function writeFileRecords(all: AdminRecord[]) {
  // Serialise writes so two quick saves never clobber each other.
  writeChain = writeChain.then(async () => {
    await fs.mkdir(DIR, { recursive: true });
    const tmp = FILE + ".tmp";
    await fs.writeFile(tmp, JSON.stringify(all, null, 1));
    await fs.rename(tmp, FILE);
  });
  return writeChain;
}

/* ----------------------------------------------------------------------- API */
export async function listRecords(kind: AdminKind): Promise<AdminRecord[]> {
  const mode = storageMode();
  if (mode === "database") {
    await ensureTables();
    const rows = (await sql()`SELECT kind, key, data, deleted, updated_at FROM admin_records WHERE kind = ${kind}`) as Array<{
      kind: AdminKind; key: string; data: Record<string, unknown>; deleted: boolean; updated_at: string;
    }>;
    return rows.map((r) => ({ kind: r.kind, key: r.key, data: r.data, deleted: r.deleted, updatedAt: String(r.updated_at) }));
  }
  if (mode === "files") return (await readFileRecords()).filter((r) => r.kind === kind);
  return [];
}

export async function getRecord(kind: AdminKind, key: string) {
  return (await listRecords(kind)).find((r) => r.key === key);
}

export async function saveRecord(kind: AdminKind, key: string, data: Record<string, unknown>, deleted = false) {
  const mode = storageMode();
  if (mode === "none") throw new Error("No storage is set up: add DATABASE_URL (see .env.example).");
  if (mode === "database") {
    await ensureTables();
    await sql()`INSERT INTO admin_records (kind, key, data, deleted, updated_at)
      VALUES (${kind}, ${key}, ${JSON.stringify(data)}::jsonb, ${deleted}, now())
      ON CONFLICT (kind, key) DO UPDATE SET data = EXCLUDED.data, deleted = EXCLUDED.deleted, updated_at = now()`;
    return;
  }
  const all = await readFileRecords();
  const rec: AdminRecord = { kind, key, data, deleted, updatedAt: new Date().toISOString() };
  const i = all.findIndex((r) => r.kind === kind && r.key === key);
  if (i >= 0) all[i] = rec;
  else all.push(rec);
  await writeFileRecords(all);
}

/** Remove the record entirely (for an original item this restores it to its original content). */
export async function removeRecord(kind: AdminKind, key: string) {
  const mode = storageMode();
  if (mode === "database") {
    await ensureTables();
    await sql()`DELETE FROM admin_records WHERE kind = ${kind} AND key = ${key}`;
  } else if (mode === "files") {
    await writeFileRecords((await readFileRecords()).filter((r) => !(r.kind === kind && r.key === key)));
  }
}

export async function putMedia(id: string, bytes: Buffer, meta: Omit<MediaMeta, "id">) {
  const mode = storageMode();
  if (mode === "none") throw new Error("No storage is set up: add DATABASE_URL (see .env.example).");
  if (mode === "database") {
    await ensureTables();
    await sql()`INSERT INTO admin_media (id, mime, bytes, width, height, blur)
      VALUES (${id}, 'image/jpeg', decode(${bytes.toString("hex")}, 'hex'), ${meta.width}, ${meta.height}, ${meta.blur})`;
    return;
  }
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(path.join(MEDIA_DIR, id + ".jpg"), bytes);
}

export async function getMedia(id: string): Promise<Buffer | null> {
  const mode = storageMode();
  if (mode === "database") {
    await ensureTables();
    const rows = (await sql()`SELECT encode(bytes, 'base64') AS b FROM admin_media WHERE id = ${id}`) as Array<{ b: string }>;
    return rows[0] ? Buffer.from(rows[0].b, "base64") : null;
  }
  if (mode === "files") {
    try {
      return await fs.readFile(path.join(MEDIA_DIR, id + ".jpg"));
    } catch {
      return null;
    }
  }
  return null;
}
