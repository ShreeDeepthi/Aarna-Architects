import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * 5 submissions per IP per hour (spec 10). Uses Upstash when configured (shared across serverless
 * instances); otherwise falls back to a per-instance in-memory window, which is only best-effort.
 */
const WINDOW_MS = 60 * 60 * 1000;

const upstash =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

const limiters = new Map<string, Ratelimit>();
const memory = new Map<string, number[]>();

export type LimitResult = { ok: boolean; retryAfter: number };

export async function rateLimit(bucket: string, key: string, max: number): Promise<LimitResult> {
  if (upstash) {
    let rl = limiters.get(`${bucket}:${max}`);
    if (!rl) {
      rl = new Ratelimit({ redis: upstash, limiter: Ratelimit.slidingWindow(max, "1 h"), prefix: `aarna:${bucket}` });
      limiters.set(`${bucket}:${max}`, rl);
    }
    const r = await rl.limit(key);
    return { ok: r.success, retryAfter: Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)) };
  }

  const now = Date.now();
  const k = `${bucket}:${key}`;
  const hits = (memory.get(k) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= max) {
    memory.set(k, hits);
    return { ok: false, retryAfter: Math.ceil((WINDOW_MS - (now - hits[0]!)) / 1000) };
  }
  hits.push(now);
  memory.set(k, hits);
  if (memory.size > 5000) for (const [mk, v] of memory) if (!v.some((t) => now - t < WINDOW_MS)) memory.delete(mk);
  return { ok: true, retryAfter: 0 };
}

export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
