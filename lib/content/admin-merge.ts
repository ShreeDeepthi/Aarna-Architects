/**
 * Merges the content that is edited in the admin on top of the built-in content. Pure functions (unit-tested).
 * A record's `key` is the project slug / testimonial id. A record on an existing item REPLACES its editable fields;
 * a record with a new key ADDS an item; a record marked `deleted` hides the item.
 */
import type { Category, GalleryItem, MediaData, Project, Testimonial } from "./types";

export type AdminRecordLike = { key: string; data: Record<string, unknown>; deleted: boolean };

/** A photograph: either uploaded through the admin (`id`) or already part of the site (`src`, under /projects/). */
export type AdminImage = { id?: string; src?: string; alt: string; width: number; height: number; blur?: string };
export type AdminProjectData = {
  title: string;
  category: Category;
  location: string;
  year?: string;
  area?: string;
  status?: string;
  brief?: string;
  designIntent?: string;
  sectionHeading?: string;
  sectionBody?: string;
  images?: AdminImage[];
};
export type AdminTestimonialData = {
  author: string;
  authorTitle?: string;
  project: string;
  projectSlug?: string;
  paragraphs: string[];
  signOff?: string;
  order?: number;
  featured?: boolean;
  hidden?: boolean;
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const imageToMedia = (i: AdminImage): MediaData => ({
  kind: "image",
  alt: i.alt,
  poster: { src: i.src ?? `/api/media/${i.id}`, width: i.width, height: i.height, blurDataURL: i.blur },
});

/** The reverse, for loading an existing project into the admin form. */
export function mediaToImage(m: MediaData): AdminImage | null {
  const p = m.poster;
  if (!p) return null;
  const up = p.src.startsWith("/api/media/") ? p.src.slice("/api/media/".length) : undefined;
  return { ...(up ? { id: up } : { src: p.src }), alt: m.alt, width: p.width, height: p.height, blur: p.blurDataURL };
}

const isEmpty = (r: AdminRecordLike) => Object.keys(r.data).length === 0;
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const toneOf = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 8;

/** Turn an admin project record into a site Project. `base` supplies anything the record does not set. */
export function projectFromAdmin(key: string, d: Partial<AdminProjectData>, base?: Project): Project {
  const title = text(d.title) ?? base?.title ?? key;
  const category = (d.category ?? base?.category ?? "residential") as Category;
  const imgs = (d.images ?? []).filter((i) => i && (typeof i.id === "string" || typeof i.src === "string"));
  const hero: MediaData = imgs[0]
    ? imageToMedia(imgs[0])
    : (base?.hero ?? { kind: "image", alt: `${title}, photograph to come`, tone: toneOf(key) });
  const gallery: GalleryItem[] = imgs.length
    ? imgs.slice(1).map((i) => ({ media: imageToMedia(i), layout: "full" as const }))
    : (base?.gallery ?? []);
  const sectionBody = text(d.sectionBody);
  const brief = text(d.brief);
  return {
    ...(base ?? { placeholder: true }),
    slug: key,
    title,
    category,
    location: text(d.location) ?? "",
    status: text(d.status) ?? (category === "ongoing" ? "Ongoing" : undefined),
    year: text(d.year),
    area: text(d.area),
    brief,
    designIntent: text(d.designIntent),
    sections: sectionBody ? [{ heading: text(d.sectionHeading) ?? "More about the project", body: sectionBody }] : undefined,
    hero,
    gallery,
    placeholder: !brief && !imgs.length && (base?.placeholder ?? true),
  } as Project;
}

export function mergeProjects(base: Project[], records: AdminRecordLike[]): Project[] {
  const byKey = new Map(records.map((r) => [r.key, r]));
  const out: Project[] = [];
  for (const p of base) {
    const r = byKey.get(p.slug);
    if (!r) out.push(p);
    else if (!r.deleted) out.push(isEmpty(r) ? p : projectFromAdmin(p.slug, r.data as Partial<AdminProjectData>, p));
  }
  const known = new Set(base.map((p) => p.slug));
  for (const r of records) if (!known.has(r.key) && !r.deleted) out.push(projectFromAdmin(r.key, r.data as Partial<AdminProjectData>));
  return out;
}

export function testimonialFromAdmin(key: string, d: Partial<AdminTestimonialData>, base?: Testimonial): Testimonial {
  const paragraphs = (d.paragraphs ?? base?.paragraphs ?? []).map((p) => p.trim()).filter(Boolean);
  return {
    ...(base ?? { id: key, order: 999, hidden: false }),
    id: key,
    author: text(d.author) ?? base?.author ?? "",
    authorTitle: text(d.authorTitle),
    project: text(d.project) ?? base?.project ?? "",
    projectSlug: text(d.projectSlug),
    paragraphs,
    signOff: text(d.signOff),
    order: typeof d.order === "number" ? d.order : (base?.order ?? 999),
    featured: Boolean(d.featured),
    hidden: Boolean(d.hidden),
  };
}

/** Visible testimonials: originals overlaid with admin edits, hidden/deleted removed, ordered, one featured. */
export function mergeTestimonials(base: Testimonial[], records: AdminRecordLike[]): Testimonial[] {
  const byKey = new Map(records.map((r) => [r.key, r]));
  const all: Testimonial[] = [];
  for (const t of base) {
    const r = byKey.get(t.id);
    if (!r) all.push(t);
    else if (!r.deleted) all.push(isEmpty(r) ? t : testimonialFromAdmin(t.id, r.data as Partial<AdminTestimonialData>, t));
  }
  const known = new Set(base.map((t) => t.id));
  for (const r of records) if (!known.has(r.key) && !r.deleted) all.push(testimonialFromAdmin(r.key, r.data as Partial<AdminTestimonialData>));
  const shown = all.filter((t) => !t.hidden).sort((a, b) => a.order - b.order);
  const featured = shown.find((t) => t.featured) ?? shown[0];
  return shown.map((t) => ({ ...t, featured: t === featured }));
}

/** Everything the admin list shows, including items hidden from the site. */
export type AdminListItem = { key: string; title: string; subtitle: string; source: "original" | "edited" | "added"; hidden: boolean };

export function listAdminProjects(base: Project[], records: AdminRecordLike[]): AdminListItem[] {
  const byKey = new Map(records.map((r) => [r.key, r]));
  const items: AdminListItem[] = base.map((p) => {
    const r = byKey.get(p.slug);
    const title = r && !r.deleted ? (text((r.data as Partial<AdminProjectData>).title) ?? p.title) : p.title;
    return { key: p.slug, title, subtitle: `${p.category} · ${p.location}`, source: r && !isEmpty(r) ? "edited" : "original", hidden: Boolean(r?.deleted) };
  });
  const known = new Set(base.map((p) => p.slug));
  for (const r of records) {
    if (known.has(r.key)) continue;
    const d = r.data as Partial<AdminProjectData>;
    items.push({ key: r.key, title: text(d.title) ?? r.key, subtitle: `${d.category ?? ""} · ${d.location ?? ""}`, source: "added", hidden: r.deleted });
  }
  return items;
}

export function listAdminTestimonials(base: Testimonial[], records: AdminRecordLike[]): AdminListItem[] {
  const byKey = new Map(records.map((r) => [r.key, r]));
  const items: AdminListItem[] = base.map((t) => {
    const r = byKey.get(t.id);
    const d = (r?.data ?? {}) as Partial<AdminTestimonialData>;
    const hidden = r ? r.deleted || Boolean(d.hidden) : t.hidden;
    return { key: t.id, title: text(d.author) ?? t.author, subtitle: text(d.project) ?? t.project, source: r && !isEmpty(r) ? "edited" : "original", hidden };
  });
  const known = new Set(base.map((t) => t.id));
  for (const r of records) {
    if (known.has(r.key)) continue;
    const d = r.data as Partial<AdminTestimonialData>;
    items.push({ key: r.key, title: text(d.author) ?? r.key, subtitle: text(d.project) ?? "", source: "added", hidden: r.deleted || Boolean(d.hidden) });
  }
  return items;
}
