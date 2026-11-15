"use client";

import { useState } from "react";

type Props = { kind: "project" | "testimonial"; id: string; source: "original" | "edited" | "added"; hidden: boolean };

/** Hide / show / remove (or reset an original to how it was). */
export default function ItemActions({ kind, id, source, hidden }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: "hide" | "show" | "remove") {
    if (action === "remove") {
      const msg = source === "added" ? "Delete this for good? This cannot be undone." : "Reset this to the original version? Your edits will be lost.";
      if (!window.confirm(msg)) return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, key: id, action }),
      });
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Failed");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setBusy(false);
    }
  }

  const btn = "inline-flex min-h-11 items-center px-3 font-heading text-[12px] font-semibold uppercase tracking-[0.06em] text-ink underline-offset-4 hover:underline disabled:opacity-50";
  return (
    <span className="inline-flex flex-wrap items-center">
      <button type="button" className={btn} disabled={busy} onClick={() => run(hidden ? "show" : "hide")}>
        {hidden ? "Show" : "Hide"}
      </button>
      {(source === "added" || source === "edited") && (
        <button type="button" className={btn} disabled={busy} onClick={() => run("remove")}>
          {source === "added" ? "Delete" : "Reset"}
        </button>
      )}
      {error && (
        <span role="alert" className="text-[13px] text-[#b3261e]">
          {error}
        </span>
      )}
    </span>
  );
}
