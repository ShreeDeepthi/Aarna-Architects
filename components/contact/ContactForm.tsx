"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PROJECT_TYPES, contactSchema, fieldErrors } from "@/lib/contact-schema";
import { track } from "@/lib/motion";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, o: { sitekey: string; callback: (t: string) => void; "expired-callback": () => void; "error-callback": () => void; theme?: string }) => string;
      reset: (id?: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Status = "idle" | "sending" | "done" | "error";

/**
 * Contact form (spec 8.8). Validates on the client with the same zod schema the server uses, has a
 * honeypot field, and a Cloudflare Turnstile widget (loaded only here, only when a site key is set).
 */
export default function ContactForm() {
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const [token, setToken] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!SITE_KEY || !widget.current) return;
    const mount = () => {
      if (!window.turnstile || !widget.current || widgetId.current) return;
      widgetId.current = window.turnstile.render(widget.current, {
        sitekey: SITE_KEY,
        theme: "light",
        callback: setToken,
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };
    if (window.turnstile) mount();
    else {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.defer = true;
      s.onload = mount;
      document.head.appendChild(s);
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      projectType: String(fd.get("projectType") ?? ""),
      location: String(fd.get("location") ?? ""),
      timeline: String(fd.get("timeline") ?? ""),
      message: String(fd.get("message") ?? ""),
      website: String(fd.get("website") ?? ""),
      turnstileToken: token,
    };

    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      setStatus("idle");
      form.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    if (SITE_KEY && !token) {
      setErrors({ form: "Please complete the verification below." });
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; errors?: Record<string, string> };
      if (res.ok && body.ok) {
        track("form_submit");
        setStatus("done");
        return;
      }
      if (body.errors) setErrors(body.errors);
      setMessage(body.error ?? "Something went wrong. Please try again.");
      setStatus("error");
      if (SITE_KEY) {
        window.turnstile?.reset(widgetId.current);
        setToken("");
      }
    } catch {
      setMessage("We could not reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  const f = (name: string) => ({
    id: `${uid}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${uid}-${name}-err` : undefined,
  });
  const err = (name: string) =>
    errors[name] ? (
      <p id={`${uid}-${name}-err`} role="alert" className="mt-2 text-[0.9rem] font-normal">
        {errors[name]}
      </p>
    ) : null;

  if (status === "done") {
    return (
      <div role="status" className="flex min-h-[420px] animate-[fade-in_1200ms_var(--ease-soft)_both] flex-col items-start justify-center">
        <p className="label">Thank you</p>
        <p className="font-display mt-4 max-w-[18ch] text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.1]">
          We have your message and will be in touch shortly.
        </p>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-8" aria-busy={status === "sending"}>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="field">
          <label htmlFor={`${uid}-name`} className="label block">Name</label>
          <input {...f("name")} type="text" autoComplete="name" required maxLength={100} />
          {err("name")}
        </div>
        <div className="field">
          <label htmlFor={`${uid}-email`} className="label block">Email</label>
          <input {...f("email")} type="email" autoComplete="email" required maxLength={200} />
          {err("email")}
        </div>
        <div className="field">
          <label htmlFor={`${uid}-phone`} className="label block">Phone</label>
          <input {...f("phone")} type="tel" autoComplete="tel" required maxLength={20} />
          {err("phone")}
        </div>
        <div className="field">
          <label htmlFor={`${uid}-projectType`} className="label block">Project type</label>
          <select {...f("projectType")} required defaultValue="">
            <option value="" disabled>
              Select…
            </option>
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {err("projectType")}
        </div>
        <div className="field">
          <label htmlFor={`${uid}-location`} className="label block">Project location</label>
          <input {...f("location")} type="text" autoComplete="off" required maxLength={150} />
          {err("location")}
        </div>
        <div className="field">
          <label htmlFor={`${uid}-timeline`} className="label block">
            Approximate timeline <span className="opacity-70">(optional)</span>
          </label>
          <input {...f("timeline")} type="text" autoComplete="off" maxLength={100} />
          {err("timeline")}
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${uid}-message`} className="label block">Message</label>
        <textarea {...f("message")} rows={5} required maxLength={2000} />
        {err("message")}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Leave this field empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {SITE_KEY && <div ref={widget} className="min-h-[65px]" />}
      {errors.form && (
        <p role="alert" className="font-normal">
          {errors.form}
        </p>
      )}
      {status === "error" && (
        <p role="alert" className="font-normal">
          {message}
        </p>
      )}

      <button type="submit" className="btn" disabled={status === "sending"}>
        <span>{status === "sending" ? "Sending…" : "Send enquiry"}</span>
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </button>
    </form>
  );
}
