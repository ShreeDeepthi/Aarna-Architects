import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema, fieldErrors } from "@/lib/contact-schema";
import { dbConfigured, insertLead } from "@/lib/server/db";
import { clientIp, rateLimit } from "@/lib/server/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV !== "production"; // fail closed in production
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(5000),
    });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}

/**
 * Lead intake. Order: size check -> rate limit (5/IP/hour) -> honeypot -> zod -> Turnstile -> store + email.
 * Lead contents are NEVER logged or written to a public file: only generic error text reaches the console.
 */
export async function POST(req: Request) {
  const ip = clientIp(req);

  const rl = await rateLimit("contact", ip, 5);
  if (!rl.ok) return json({ error: "Too many enquiries from this connection. Please try again later." }, 429, { "Retry-After": String(rl.retryAfter) });

  const raw = await req.text();
  if (raw.length > 12_000) return json({ error: "Message too large." }, 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  // Honeypot: bots fill the hidden field. Answer exactly like a success so they learn nothing.
  if (typeof body === "object" && body && typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website.length > 0) {
    return json({ ok: true });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Please check the highlighted fields.", errors: fieldErrors(parsed.error) }, 400);
  const lead = parsed.data;

  if (!(await verifyTurnstile(lead.turnstileToken, ip))) {
    return json({ error: "We could not verify that you are human. Please try again." }, 400);
  }

  const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL && process.env.CONTACT_FROM_EMAIL);
  if (!dbConfigured() && !emailConfigured) {
    console.error("[contact] no lead destination configured (DATABASE_URL or RESEND_API_KEY)"); // generic: no lead data
    return json({ error: "The form is temporarily unavailable. Please call or email us directly." }, 503);
  }

  let stored = false;
  let emailed = false;

  if (dbConfigured()) {
    try {
      await insertLead({
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        projectType: lead.projectType,
        location: lead.location,
        timeline: lead.timeline,
        message: lead.message,
        ipHash: createHash("sha256").update(ip + (process.env.LEADS_IP_SALT ?? "")).digest("hex"),
      });
      stored = true;
    } catch {
      console.error("[contact] database insert failed");
    }
  }

  if (emailConfigured) {
    try {
      const subject = `New enquiry: ${lead.projectType} (${lead.name})`.replace(/[\r\n]+/g, " ").slice(0, 150);
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.CONTACT_FROM_EMAIL!,
        to: process.env.CONTACT_TO_EMAIL!.split(",").map((s) => s.trim()),
        replyTo: lead.email,
        subject,
        text: [
          `Name: ${lead.name}`,
          `Email: ${lead.email}`,
          `Phone: ${lead.phone}`,
          `Project type: ${lead.projectType}`,
          `Location: ${lead.location}`,
          `Timeline: ${lead.timeline || "(not given)"}`,
          "",
          lead.message,
        ].join("\n"),
      });
      emailed = !error;
      if (error) console.error("[contact] email send failed");
    } catch {
      console.error("[contact] email send failed");
    }
  }

  if (!stored && !emailed) return json({ error: "Something went wrong on our side. Please call or email us directly." }, 502);
  return json({ ok: true });
}
