"use client";

import { useState } from "react";
import { inputCls, labelCls, solidBtn } from "./ui";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
      });
      if (res.ok) {
        window.location.href = "/admin";
        return;
      }
      setError(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Could not sign in.");
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="u" className={labelCls}>Username</label>
        <input id="u" name="username" autoComplete="username" required className={inputCls} />
      </div>
      <div>
        <label htmlFor="p" className={labelCls}>Password</label>
        <input id="p" name="password" type="password" autoComplete="current-password" required className={inputCls} />
      </div>
      {error && (
        <p role="alert" className="text-[14px] font-medium text-[#b3261e]">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={`${solidBtn} w-full`}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
