import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, adminConfigured, verifyToken } from "./admin-token";

/** Is the current request from a logged-in admin? */
export async function isAdmin(): Promise<boolean> {
  return verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Server-component guard: send anyone who is not signed in to the login page. */
export async function requireAdmin() {
  if (!adminConfigured() || !(await isAdmin())) redirect("/admin/login");
}

/**
 * CSRF guard for the JSON API: browsers always send Origin on cross-site POSTs, so it must match our host.
 * (The session cookie is also SameSite=Strict.)
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Shared guard for admin API routes. Returns an error Response, or null when the request is allowed. */
export async function guardApi(req: Request): Promise<Response | null> {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin" }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: "Not signed in" }, { status: 401 });
  return null;
}
