import { revalidatePath } from "next/cache";
import { guardApi } from "@/lib/server/admin-auth";
import { getAdminProjectList, getAdminTestimonialList } from "@/lib/content";
import { slugify } from "@/lib/content/admin-merge";
import { getRecord, removeRecord, saveRecord, storageMode, type AdminKind } from "@/lib/server/admin-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\u0000/g, "").slice(0, max) : "");
const CATEGORIES = ["residential", "commercial", "green", "ongoing"];

function cleanProject(d: Record<string, unknown>) {
  const images = Array.isArray(d.images) ? d.images.slice(0, 80) : [];
  return {
    title: str(d.title, 160).trim(),
    category: CATEGORIES.includes(String(d.category)) ? d.category : "residential",
    location: str(d.location, 160).trim(),
    year: str(d.year, 40).trim(),
    area: str(d.area, 60).trim(),
    status: str(d.status, 60).trim(),
    brief: str(d.brief, 8000).trim(),
    designIntent: str(d.designIntent, 8000).trim(),
    sectionHeading: str(d.sectionHeading, 120).trim(),
    sectionBody: str(d.sectionBody, 20000).trim(),
    images: images
      .map((i) => i as Record<string, unknown>)
      .filter(
        (i) =>
          (typeof i.id === "string" && /^[A-Za-z0-9_-]{6,32}$/.test(i.id)) ||
          (typeof i.src === "string" && /^\/projects\/[a-z0-9-]+\/[A-Za-z0-9._-]+$/.test(i.src)),
      )
      .map((i) => ({
        ...(typeof i.id === "string" ? { id: String(i.id) } : { src: String(i.src) }),
        alt: str(i.alt, 240).trim() || "Project photograph",
        width: Math.max(1, Math.min(10000, Number(i.width) || 1)),
        height: Math.max(1, Math.min(10000, Number(i.height) || 1)),
        blur: typeof i.blur === "string" && i.blur.startsWith("data:image/jpeg;base64,") && i.blur.length < 3000 ? i.blur : undefined,
      })),
  };
}

function cleanTestimonial(d: Record<string, unknown>) {
  const paragraphs = (Array.isArray(d.paragraphs) ? d.paragraphs : []).map((p) => str(p, 6000).trim()).filter(Boolean).slice(0, 20);
  return {
    author: str(d.author, 200).trim(),
    authorTitle: str(d.authorTitle, 200).trim(),
    project: str(d.project, 200).trim(),
    projectSlug: str(d.projectSlug, 100).trim(),
    paragraphs,
    signOff: str(d.signOff, 200).trim(),
    order: Math.max(0, Math.min(9999, Number(d.order) || 0)),
    featured: Boolean(d.featured),
    hidden: Boolean(d.hidden),
  };
}

/** Create or update a project / testimonial. `key` is empty for a new item (the slug / id is generated). */
export async function POST(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  if (storageMode() === "none") return Response.json({ error: "No storage is set up (add DATABASE_URL)." }, { status: 503 });

  let body: { kind?: AdminKind; key?: string; data?: Record<string, unknown>; action?: "hide" | "show" | "remove" };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const kind = body.kind;
  if (kind !== "project" && kind !== "testimonial") return Response.json({ error: "Unknown kind" }, { status: 400 });

  try {
    let key = typeof body.key === "string" ? body.key : "";
    if (key && !/^[a-z0-9-]{1,100}$/.test(key)) return Response.json({ error: "Bad key" }, { status: 400 });

    // hide / show again keep the item's content; remove deletes an added item, or resets an original to its first version.
    if (body.action === "hide" || body.action === "show" || body.action === "remove") {
      if (!key) return Response.json({ error: "Missing key" }, { status: 400 });
      if (body.action === "remove") await removeRecord(kind, key);
      else {
        const list = kind === "project" ? await getAdminProjectList() : await getAdminTestimonialList();
        if (!list.some((i) => i.key === key)) return Response.json({ error: "Not found" }, { status: 404 });
        const existing = await getRecord(kind, key);
        await saveRecord(kind, key, existing?.data ?? {}, body.action === "hide");
      }
    } else {
      const data = kind === "project" ? cleanProject(body.data ?? {}) : cleanTestimonial(body.data ?? {});
      if (kind === "project" && !(data as { title: string }).title) return Response.json({ error: "A project needs a title." }, { status: 400 });
      if (kind === "testimonial" && !(data as { author: string }).author) return Response.json({ error: "A testimonial needs a name." }, { status: 400 });
      if (kind === "testimonial" && !(data as { paragraphs: string[] }).paragraphs.length) return Response.json({ error: "A testimonial needs some text." }, { status: 400 });

      if (!key) {
        const base = slugify(kind === "project" ? (data as { title: string }).title : (data as { author: string }).author) || kind;
        const taken = new Set((kind === "project" ? await getAdminProjectList() : await getAdminTestimonialList()).map((i) => i.key));
        key = base;
        for (let n = 2; taken.has(key); n++) key = `${base}-${n}`;
      }
      await saveRecord(kind, key, data as Record<string, unknown>, false);
    }

    // Rebuild the public pages that show this content.
    revalidatePath("/", "layout");
    return Response.json({ ok: true, key }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[admin] save failed", e instanceof Error ? e.message : "");
    return Response.json({ error: "Could not save. Check the storage settings." }, { status: 500 });
  }
}
