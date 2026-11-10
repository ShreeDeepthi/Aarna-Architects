/**
 * Content access. Pages call these async getters only, so the data source can change (static -> Sanity)
 * without touching pages. See lib/content/sanity.ts for the CMS-backed implementation.
 */
import { loadFromSanity } from "./sanity";
import { projects as staticProjects, projectBySlug, selectedSlugs } from "./projects";
import {
  awards as staticAwards,
  awardNames,
  details,
  heroSlides,
  publications as staticPublications,
  team as staticTeam,
  visibleTestimonials,
} from "./static";
import type { Award, Project, Publication, TeamMember, Testimonial } from "./types";

export async function getProjects(): Promise<Project[]> {
  return (await loadFromSanity<Project[]>("projects")) ?? staticProjects;
}

export async function getProject(slug: string): Promise<Project | undefined> {
  const all = await getProjects();
  return all.find((p) => p.slug === slug) ?? (all === staticProjects ? projectBySlug(slug) : undefined);
}

export async function getSelectedProjects(): Promise<Project[]> {
  const all = await getProjects();
  return selectedSlugs.map((s) => all.find((p) => p.slug === s)).filter((p): p is Project => Boolean(p));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return (await loadFromSanity<Testimonial[]>("testimonials")) ?? visibleTestimonials();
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
