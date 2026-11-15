import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Pure session-token helpers (no Next imports, so they can be unit-tested). */
export const SESSION_COOKIE = "aarna_admin";
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export const adminConfigured = () => Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);

/** Signing secret. Use ADMIN_SESSION_SECRET; if it is missing, derive one from the credentials (still unguessable). */
const secret = () =>
  process.env.ADMIN_SESSION_SECRET ||
  createHash("sha256").update(`aarna-admin|${process.env.ADMIN_USERNAME}|${process.env.ADMIN_PASSWORD}`).digest("hex");

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

/** Compares two strings in constant time (hashes both to equal length first). */
export const safeEqual = (a: string, b: string) => {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
};

export function checkCredentials(username: string, password: string): boolean {
  if (!adminConfigured()) return false;
  // Evaluate both comparisons so timing does not reveal which one failed.
  const u = safeEqual(username, process.env.ADMIN_USERNAME!);
  const p = safeEqual(password, process.env.ADMIN_PASSWORD!);
  return u && p;
}

export function makeToken(now = Date.now()): string {
  const payload = `v1.${now + SESSION_TTL_MS}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined, now = Date.now()): boolean {
  if (!token || !adminConfigured()) return false;
  const [v, exp, sig] = token.split(".");
  if (v !== "v1" || !exp || !sig) return false;
  const expected = sign(`${v}.${exp}`);
  if (sig.length !== expected.length || !safeEqual(sig, expected)) return false;
  return Number(exp) > now;
}
