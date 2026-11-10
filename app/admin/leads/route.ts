import { timingSafeEqual } from "node:crypto";
import { dbConfigured, listLeads } from "@/lib/server/db";
import { clientIp, rateLimit } from "@/lib/server/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Simple password-protected leads view with CSV export (spec 10). HTTP Basic auth against
 * LEADS_ADMIN_PASSWORD (any username). Disabled (404) until the password and database are configured.
 *   GET /admin/leads            -> HTML table
 *   GET /admin/leads?format=csv -> CSV download
 */
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
// Neutralise spreadsheet formula injection in CSV cells.
const csvCell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;

function authorised(req: Request): boolean {
  const pw = process.env.LEADS_ADMIN_PASSWORD;
  if (!pw) return false;
  const h = req.headers.get("authorization") ?? "";
  if (!h.startsWith("Basic ")) return false;
  const given = Buffer.from(h.slice(6), "base64").toString().split(":").slice(1).join(":");
  const a = Buffer.from(given);
  const b = Buffer.from(pw);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!process.env.LEADS_ADMIN_PASSWORD || !dbConfigured()) return new Response("Not found", { status: 404, headers });

  const rl = await rateLimit("leads-auth", clientIp(req), 20);
  if (!rl.ok) return new Response("Too many attempts", { status: 429, headers: { ...headers, "Retry-After": String(rl.retryAfter) } });
  if (!authorised(req)) {
    return new Response("Authentication required", { status: 401, headers: { ...headers, "WWW-Authenticate": 'Basic realm="Aarna leads", charset="UTF-8"' } });
  }

  const rows = await listLeads();
  const cols = ["createdAt", "name", "email", "phone", "projectType", "location", "timeline", "message"] as const;

  if (new URL(req.url).searchParams.get("format") === "csv") {
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(String(r[c] instanceof Date ? (r[c] as Date).toISOString() : r[c]))).join(","))].join("\n");
    return new Response(csv, { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="aarna-leads.csv"' } });
  }

  const html = `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Leads</title>
<style>body{font:14px system-ui;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px 8px;vertical-align:top;text-align:left}th{background:#eee}td.m{white-space:pre-wrap;max-width:420px}</style>
<h1>Leads (${rows.length})</h1><p><a href="?format=csv">Download CSV</a></p>
<table><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>
${rows.map((r) => `<tr>${cols.map((c) => `<td${c === "message" ? ' class="m"' : ""}>${esc(String(r[c] instanceof Date ? (r[c] as Date).toISOString() : r[c]))}</td>`).join("")}</tr>`).join("")}
</tbody></table>`;
  return new Response(html, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
