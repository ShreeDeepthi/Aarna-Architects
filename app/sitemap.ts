import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { categoryMeta } from "@/lib/content/projects";

const base = "https://aarna-architects.com";
export const revalidate = 3600; // picks up projects added in the admin

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const now = new Date();
  const fixed = ["", "/about", "/about/team", "/projects", "/details", "/recognitions/awards", "/recognitions/media", "/testimonials", "/contact"];
  return [
    ...fixed.map((p) => ({ url: base + p, lastModified: now, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...Object.keys(categoryMeta).map((c) => ({ url: `${base}/projects/${c}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
