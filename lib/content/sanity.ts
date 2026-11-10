import { createClient } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";
import type { Award, GalleryItem, MediaData, Project, Publication, TeamMember, Testimonial } from "./types";

/**
 * CMS-backed content. Active only when NEXT_PUBLIC_SANITY_PROJECT_ID is set AND the dataset has documents;
 * otherwise callers fall back to the static content in lib/content/{projects,static}.ts. That keeps the site
 * fully populated before the client's Sanity project exists. Revalidates every 60s (no webhook yet).
 */
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

const client = projectId ? createClient({ projectId, dataset, apiVersion: "2025-01-01", useCdn: true }) : null;
const builder = projectId ? imageUrlBuilder({ projectId, dataset }) : null;

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const media = (m: Raw | null | undefined): MediaData => {
  const poster = m?.poster ?? m?.image;
  const url = poster && builder ? builder.image(poster).width(2400).auto("format").url() : undefined;
  const dim = poster?.asset?._ref?.match(/-(\d+)x(\d+)-/);
  return {
    kind: m?.kind === "video" ? "video" : "image",
    alt: m?.alt ?? "",
    summary: m?.summary,
    muxPlaybackId: m?.muxPlaybackId,
    mp4: m?.mp4,
    webm: m?.webm,
    portraitMp4: m?.portraitMp4,
    poster: url ? { src: url, width: Number(dim?.[1] ?? 2400), height: Number(dim?.[2] ?? 1600) } : undefined,
    tone: 0,
  };
};

const layoutMap: Record<string, GalleryItem["layout"]> = {
  "full-bleed": "full",
  "portrait-pair": "pair",
  "wide-and-tall": "wide-tall",
};

const queries = {
  projects: `*[_type=="project" && !(_id in path("drafts.**"))] | order(order asc, title asc){
    "slug": slug.current, title, category, location, status, year, area, facts[]{label,value}, brief, designIntent,
    sections[]{heading,body}, credits[]{role,name}, hero, gallery[]{alt,caption,layout,image}
  }`,
  testimonials: `*[_type=="testimonial" && !hidden && !(_id in path("drafts.**"))] | order(order asc){
    "id": _id, order, "project": coalesce(project->title, projectLabel), "projectSlug": project->slug.current,
    author, authorTitle, "paragraphs": quote, signOff, featured
  }`,
  awards: `*[_type=="award" && !(_id in path("drafts.**"))] | order(year asc){ year, person, body, "detail": title }`,
  publications: `*[_type=="publication" && !(_id in path("drafts.**"))] | order(date desc){ title, outlet, date, issue, type, url }`,
  team: `*[_type=="teamMember" && !(_id in path("drafts.**"))] | order(order asc){ name, role, bio, photo }`,
} as const;

type Kind = keyof typeof queries;

export async function loadFromSanity<T>(kind: Kind): Promise<T | null> {
  if (!client) return null;
  try {
    const rows = await client.fetch<Raw[]>(queries[kind], {}, { next: { revalidate: 60 } });
    if (!rows?.length) return null;

    switch (kind) {
      case "projects":
        return rows.map(
          (r): Project => ({
            slug: r.slug,
            title: r.title,
            category: r.category,
            location: r.location ?? "",
            status: r.status ?? (r.category === "ongoing" ? "Ongoing" : undefined),
            year: r.year,
            area: r.area,
            facts: r.facts,
            brief: r.brief,
            designIntent: r.designIntent,
            sections: r.sections,
            credits: r.credits,
            hero: media(r.hero),
            gallery: (r.gallery ?? []).map((g: Raw, i: number) => ({
              media: { ...media(g), alt: g.alt ?? "", tone: i },
              caption: g.caption,
              layout: layoutMap[g.layout] ?? "full",
            })),
            placeholder: !r.brief,
          }),
        ) as T;
      case "testimonials":
        return rows.map((r, i): Testimonial => ({ ...(r as Testimonial), hidden: false, featured: r.featured ?? i === 0 })) as T;
      case "awards":
        return rows as unknown as T;
      case "publications":
        return rows as unknown as T;
      case "team":
        return rows.map((r): TeamMember => ({ name: r.name, role: r.role, bio: r.bio, photo: r.photo ? media({ image: r.photo }) : undefined })) as T;
    }
  } catch {
    return null; // CMS unreachable: serve the static content rather than failing the page
  }
}

export type { Award, Publication };
