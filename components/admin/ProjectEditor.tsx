"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { AdminImage, AdminProjectData } from "@/lib/content/admin-merge";
import { inputCls, labelCls, lineBtn, solidBtn } from "./ui";

type Form = Omit<AdminProjectData, "images"> & { images: AdminImage[] };

/** Shrinks a photo in the browser: JPEG, longest side ≤ 2200px, plus a tiny blurred preview. */
async function shrink(file: File): Promise<{ blob: Blob; width: number; height: number; blur: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
  const width = Math.max(1, Math.round(bmp.width * scale));
  const height = Math.max(1, Math.round(bmp.height * scale));
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("This browser cannot process photos.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bmp, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
  if (!blob) throw new Error("Could not process that photo.");
  const t = document.createElement("canvas");
  t.width = 16;
  t.height = Math.max(1, Math.round((16 * height) / width));
  t.getContext("2d")?.drawImage(bmp, 0, 0, t.width, t.height);
  return { blob, width, height, blur: t.toDataURL("image/jpeg", 0.5) };
}

const imgUrl = (i: AdminImage) => (i.id ? `/api/media/${i.id}` : (i.src ?? ""));

export default function ProjectEditor({ itemKey, initial }: { itemKey: string | null; initial: Form }) {
  const [f, setF] = useState<Form>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMsg(null);
    try {
      for (const file of Array.from(files)) {
        const s = await shrink(file);
        const fd = new FormData();
        fd.append("file", s.blob, "photo.jpg");
        fd.append("blur", s.blur);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const j = (await res.json().catch(() => ({}))) as { id?: string; width?: number; height?: number; error?: string };
        if (!res.ok || !j.id) throw new Error(j.error ?? "Upload failed");
        const img: AdminImage = { id: j.id, alt: "", width: j.width ?? s.width, height: j.height ?? s.height, blur: s.blur };
        setF((p) => ({ ...p, images: [...p.images, img] }));
      }
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Upload failed" });
    }
    if (fileRef.current) fileRef.current.value = "";
    setBusy(false);
  }

  const move = (i: number, d: number) =>
    setF((p) => {
      const a = [...p.images];
      const j = i + d;
      if (j < 0 || j >= a.length) return p;
      const t = a[i]!;
      a[i] = a[j]!;
      a[j] = t;
      return { ...p, images: a };
    });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "project", key: itemKey ?? undefined, data: f }),
      });
      const j = (await res.json().catch(() => ({}))) as { key?: string; error?: string };
      if (!res.ok) throw new Error(j.error ?? "Could not save");
      if (!itemKey && j.key) {
        window.location.href = `/admin/projects/${encodeURIComponent(j.key)}?saved=1`;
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
        <div className="md:col-span-2">
          <label htmlFor="title" className={labelCls}>Title *</label>
          <input id="title" required maxLength={120} className={inputCls} value={f.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label htmlFor="cat" className={labelCls}>Category</label>
          <select id="cat" className={inputCls} value={f.category} onChange={(e) => set("category", e.target.value as Form["category"])}>
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
            <option value="green">Green</option>
            <option value="ongoing">Ongoing</option>
          </select>
        </div>
        <div>
          <label htmlFor="loc" className={labelCls}>Location</label>
          <input id="loc" className={inputCls} value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="Hyderabad" />
        </div>
        <div>
          <label htmlFor="yr" className={labelCls}>Year</label>
          <input id="yr" className={inputCls} value={f.year ?? ""} onChange={(e) => set("year", e.target.value)} />
        </div>
        <div>
          <label htmlFor="area" className={labelCls}>Area</label>
          <input id="area" className={inputCls} value={f.area ?? ""} onChange={(e) => set("area", e.target.value)} placeholder="4,500 sq ft" />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="status" className={labelCls}>Status</label>
          <input id="status" className={inputCls} value={f.status ?? ""} onChange={(e) => set("status", e.target.value)} placeholder="Completed" />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="brief" className={labelCls}>About the project</label>
          <textarea id="brief" rows={5} className={inputCls} value={f.brief ?? ""} onChange={(e) => set("brief", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="di" className={labelCls}>Design intent</label>
          <textarea id="di" rows={3} className={inputCls} value={f.designIntent ?? ""} onChange={(e) => set("designIntent", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="sh" className={labelCls}>Extra section heading</label>
          <input id="sh" className={inputCls} value={f.sectionHeading ?? ""} onChange={(e) => set("sectionHeading", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="sb" className={labelCls}>Extra section text</label>
          <textarea id="sb" rows={4} className={inputCls} value={f.sectionBody ?? ""} onChange={(e) => set("sectionBody", e.target.value)} />
        </div>
      </div>

      <section className="border border-line bg-white p-6" aria-labelledby="ph">
        <h2 id="ph" className="font-heading text-[20px] font-medium text-ink">Photos</h2>
        <p className="mt-1 text-[14px]">The first photo is the cover. Use the arrows to reorder. Describe each photo briefly for people who cannot see it.</p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {f.images.map((im, i) => (
            <li key={`${im.id ?? im.src}-${i}`} className="border border-line p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgUrl(im)} alt="" className="h-40 w-full bg-snow object-cover" />
              <label className={`${labelCls} mt-3`} htmlFor={`alt${i}`}>Photo {i + 1}{i === 0 ? " (cover)" : ""} description</label>
              <input
                id={`alt${i}`}
                className={inputCls}
                value={im.alt}
                onChange={(e) => setF((p) => ({ ...p, images: p.images.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)) }))}
              />
              <div className="mt-2 flex flex-wrap">
                <button type="button" className="min-h-11 px-3 text-[13px] font-semibold uppercase underline" disabled={i === 0} onClick={() => move(i, -1)}>Earlier</button>
                <button type="button" className="min-h-11 px-3 text-[13px] font-semibold uppercase underline" disabled={i === f.images.length - 1} onClick={() => move(i, 1)}>Later</button>
                <button type="button" className="min-h-11 px-3 text-[13px] font-semibold uppercase text-[#b3261e] underline" onClick={() => set("images", f.images.filter((_, k) => k !== i))}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <input ref={fileRef} id="files" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} />
          <label htmlFor="files" className={`${lineBtn} cursor-pointer`}>{busy ? "Working…" : "Add photos"}</label>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={solidBtn}>{busy ? "Please wait…" : "Save"}</button>
        <Link href="/admin/projects" className={lineBtn}>Back to the list</Link>
        {msg && (
          <p role={msg.ok ? "status" : "alert"} className={`text-[14px] font-medium ${msg.ok ? "text-ink" : "text-[#b3261e]"}`}>
            {msg.text}
          </p>
        )}
      </div>
    </form>
  );
}
