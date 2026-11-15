import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/server/admin-auth";
import { SESSION_COOKIE, SESSION_TTL_MS, adminConfigured, checkCredentials, makeToken } from "@/lib/server/admin-token";
import { clientIp, rateLimit } from "@/lib/server/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Sign in: 10 attempts per IP per hour, same-origin only, constant-time comparison, a pause on failure. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  if (!adminConfigured()) return json({ error: "Admin is not set up yet." }, 503);

  const rl = await rateLimit("admin-login", clientIp(req), 10);
  if (!rl.ok) return json({ error: "Too many attempts. Try again later." }, 429, { "Retry-After": String(rl.retryAfter) });

  let body: { username?: unknown; password?: unknown } = {};
  try {
    body = await req.json();
  } catch {}
  const ok = typeof body.username === "string" && typeof body.password === "string" && checkCredentials(body.username, body.password);
  if (!ok) {
    await sleep(500);
    return json({ error: "Wrong username or password." }, 401);
  }

  const res = json({ ok: true });
  res.cookies.set(SESSION_COOKIE, makeToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: new URL(req.url).protocol === "https:",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return res;
}
