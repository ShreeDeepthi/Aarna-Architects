/**
 * Content access. Pages call these async getters only, so the data source can change without touching pages.
 * Base content = Sanity (when configured) or the built-in content; the admin's edits are overlaid on top
 * (lib/content/admin-merge.ts). If admin storage is unreachable the site simply shows the base content.
 */
import { mergeProjects, mergeTestimonials, listAdminProjects, listAdminTestimonials } from "./admin-merge";
import { loadFromSanity } from "./sanity";
import { projects as staticProjects, selectedSlugs } from "./projects";
import {
  awards as staticAwards,
  awardNames,
  details,
  heroSlides,
  publications as staticPublications,
  team as staticTeam,
  testimonials as allStaticTestimonials,
  visibleTestimonials,
} from "./static";
import type { Award, Project, Publication, TeamMember, Testimonial } from "./types";
import { listRecords, type AdminKind } from "../server/admin-store";

async function adminRecords(kind: AdminKind) {
  try {
    return await listRecords(kind);
  } catch (e) {
    console.error("[admin] could not read admin content; showing built-in content", e instanceof Error ? e.message : "");
    return [];
  }
}

const baseProjects = async (): Promise<Project[]> => (await loadFromSanity<Project[]>("projects")) ?? staticProjects;
const baseTestimonials = async (): Promise<Testimonial[]> =>
  (await loadFromSanity<Testimonial[]>("testimonials")) ?? allStaticTestimonials;

/** Every list of projects is alphabetical by title (capitals ignored, numbers in numeric order). */
const byTitle = <T extends { title: string }>(list: T[]) =>
  [...list].sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base", numeric: true }));

export async function getProjects(): Promise<Project[]> {
  return byTitle(mergeProjects(await baseProjects(), await adminRecords("project")));
}

export async function getProject(slug: string): Promise<Project | undefined> {
  const all = await getProjects();
  return all.find((p) => p.slug === slug);
}

export async function getSelectedProjects(): Promise<Project[]> {
  const all = await getProjects();
  return selectedSlugs.map((s) => all.find((p) => p.slug === s)).filter((p): p is Project => Boolean(p));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const records = await adminRecords("testimonial");
  // With no admin edits and no CMS, keep the original behaviour exactly.
  if (!records.length && !(await loadFromSanity<Testimonial[]>("testimonials"))) return visibleTestimonials();
  return mergeTestimonials(await baseTestimonials(), records);
}

export async function getAwards(): Promise<Award[]> {
  return (await loadFromSanity<Award[]>("awards")) ?? staticAwards;
}

export async function getPublications(): Promise<Publication[]> {
  return (await loadFromSanity<Publication[]>("publications")) ?? staticPublications;
}

export async function getTeam(): Promise<TeamMember[]> {
  return (await loadFromSanity<TeamMember[]>("team")) ?? staticTeam;
}

export const getHeroSlides = async () => heroSlides;
export const getAwardNames = async () => awardNames;
export const getDetails = async () => details;

/* ---- for the admin screens (includes items hidden from the site) ---- */
export async function getAdminProjectList() {
  return byTitle(listAdminProjects(await baseProjects(), await adminRecords("project")));
}
export async function getAdminTestimonialList() {
  return listAdminTestimonials(await baseTestimonials(), await adminRecords("testimonial"));
}
export async function getBaseProject(slug: string) {
  return (await baseProjects()).find((p) => p.slug === slug);
}
export async function getBaseTestimonial(id: string) {
  return (await baseTestimonials()).find((t) => t.id === id);
}
