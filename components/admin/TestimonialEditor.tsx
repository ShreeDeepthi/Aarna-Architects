"use client";

import Link from "next/link";
import { useState } from "react";
import { inputCls, labelCls, lineBtn, solidBtn } from "./ui";

export type TForm = {
  author: string;
  authorTitle: string;
  project: string;
  projectSlug: string;
  text: string; // paragraphs separated by a blank line
  signOff: string;
  order: number;
  featured: boolean;
  hidden: boolean;
};

export default function TestimonialEditor({ itemKey, initial, projects }: { itemKey: string | null; initial: TForm; projects: { slug: string; title: string }[] }) {
  const [f, setF] = useState<TForm>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof TForm>(k: K, v: TForm[K]) => setF((p) => ({ ...p, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const data = {
      author: f.author,
      authorTitle: f.authorTitle,
      project: f.project,
      projectSlug: f.projectSlug,
      paragraphs: f.text.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
      signOff: f.signOff,
      order: f.order,
      featured: f.featured,
      hidden: f.hidden,
    };
    try {
      const res = await fetch("/api/admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "testimonial", key: itemKey ?? undefined, data }),
      });
      const j = (await res.json().catch(() => ({}))) as { key?: string; error?: string };
      if (!res.ok) throw new Error(j.error ?? "Could not save");
      if (!itemKey && j.key) {
        window.location.href = `/admin/testimonials/${encodeURIComponent(j.key)}?saved=1`;
        return;
      }
      setMsg({ ok: true, text: "Saved. It is on the website now." });
    } catch (e2) {
      setMsg({ ok: false, text: e2 instanceof Error ? e2.message : "Could not save" });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="grid gap-5 border border-line bg-white p-6 md:grid-cols-2">
        <div>
          <label htmlFor="au" className={labelCls}>Name *</label>
          <input id="au" required className={inputCls} value={f.author} onChange={(e) => set("author", e.target.value)} />
        </div>
        <div>
          <label htmlFor="at" className={labelCls}>Role or place (optional)</label>
          <input id="at" className={inputCls} value={f.authorTitle} onChange={(e) => set("authorTitle", e.target.value)} />
        </div>
        <div>
          <label htmlFor="pr" className={labelCls}>Project name</label>
          <input id="pr" className={inputCls} value={f.project} onChange={(e) => set("project", e.target.value)} />
        </div>
        <div>
          <label htmlFor="ps" className={labelCls}>Link to a project page</label>
          <select id="ps" className={inputCls} value={f.projectSlug} onChange={(e) => set("projectSlug", e.target.value)}>
            <option value="">None</option>
            {projects.map((p) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="tx" className={labelCls}>Testimonial *</label>
          <textarea id="tx" required rows={10} className={inputCls} value={f.text} onChange={(e) => set("text", e.target.value)} />
          <p className="mt-1 text-[13px]">Leave a blank line between paragraphs. The wording is kept exactly as typed.</p>
        </div>
        <div>
          <label htmlFor="so" className={labelCls}>Sign-off (optional)</label>
          <input id="so" className={inputCls} value={f.signOff} onChange={(e) => set("signOff", e.target.value)} />
        </div>
        <div>
          <label htmlFor="or" className={labelCls}>Order (smaller shows first)</label>
          <input id="or" type="number" className={inputCls} value={f.order} onChange={(e) => set("order", Number(e.target.value) || 0)} />
        </div>
        <label className="flex min-h-11 items-center gap-3 text-[15px]">
          <input type="checkbox" className="h-6 w-6 shrink-0" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} />
          Show as the featured quote on the home page
        </label>
        <label className="flex min-h-11 items-center gap-3 text-[15px]">
          <input type="checkbox" className="h-6 w-6 shrink-0" checked={f.hidden} onChange={(e) => set("hidden", e.target.checked)} />
          Hide from the website
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={solidBtn}>{busy ? "Please wait…" : "Save"}</button>
        <Link href="/admin/testimonials" className={lineBtn}>Back to the list</Link>
        {msg && (
          <p role={msg.ok ? "status" : "alert"} className={`text-[14px] font-medium ${msg.ok ? "text-ink" : "text-[#b3261e]"}`}>
            {msg.text}
          </p>
        )}
      </div>
    </form>
  );
}
