import { describe, expect, it } from "vitest";
import raw from "@/content/testimonials.json";
import { projects, selectedSlugs } from "@/lib/content/projects";
import { awards, publications, testimonials, visibleTestimonials } from "@/lib/content/static";
import config from "@/next.config";

describe("testimonials (client wording, content flags)", () => {
  it("keeps the client's text byte-for-byte (typos and double spaces included)", () => {
    const kurage = testimonials.find((t) => t.id === "kurage")!;
    expect(kurage.paragraphs[0]).toContain("a  corporate office"); // double space is the client's
    const aikyam = testimonials.find((t) => t.id === "aikyam")!;
    expect(aikyam.paragraphs.join(" ")).toContain("aspire t to be off"); // client's typo
    for (const t of raw.testimonials) {
      expect(testimonials.find((x) => x.id === t.id)!.paragraphs).toEqual(t.paragraphs);
    }
  });

  it("hides The Peak (duplicate of Tellapur) but shows Tellapur", () => {
    const ids = visibleTestimonials().map((t) => t.id);
    expect(ids).toContain("tellapur");
    expect(ids).not.toContain("the-peak");
    expect(testimonials.find((t) => t.id === "the-peak")!.paragraphs).toEqual(testimonials.find((t) => t.id === "tellapur")!.paragraphs);
  });

  it("links only to project pages that exist; Elegance and Tellapur stay unlinked", () => {
    for (const t of testimonials) {
      if (t.projectSlug) expect(projects.some((p) => p.slug === t.projectSlug)).toBe(true);
    }
    expect(testimonials.find((t) => t.id === "elegance")!.projectSlug).toBeUndefined();
    expect(testimonials.find((t) => t.id === "tellapur")!.projectSlug).toBeUndefined();
  });

  it("defaults the featured testimonial to the first by order", () => {
    const v = visibleTestimonials();
    expect(v[0]!.featured).toBe(true);
    expect(v.filter((t) => t.featured)).toHaveLength(1);
    expect(v[0]!.order).toBe(Math.min(...v.map((t) => t.order)));
  });

  it("has 6 of 10 testimonials available", () => {
    expect(testimonials).toHaveLength(6);
  });
});

describe("old-site content", () => {
  it("never carries the injected spam link into the build", () => {
    const blob = JSON.stringify({ projects, awards, publications, testimonials });
    expect(blob.toLowerCase()).not.toContain("fundlence");
  });

  it("keeps the client's 'Jabel Ali' spelling until approved", () => {
    expect(projects.find((p) => p.slug === "villa-at-jabel-ali")!.title).toContain("Jabel Ali");
  });

  it("uses issue 112 for Neptune Glitz Dec 2023 and flags it for confirmation", () => {
    const p = publications.find((x) => x.date === "December 2023")!;
    expect(p.issue).toContain("112");
    expect(p.confirm).toBeTruthy();
  });

  it("has unique slugs and the six selected works exist", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    expect(selectedSlugs).toHaveLength(6);
    for (const s of selectedSlugs) expect(projects.some((p) => p.slug === s)).toBe(true);
  });

  it("covers every redirect target in the spec (section 11) with a real project page", () => {
    for (const slug of ["dream-ville", "biophilic-workspace", "woxsen-curated-dining", "hillridge-springs-apartment"]) {
      expect(projects.some((p) => p.slug === slug)).toBe(true);
    }
  });
});

describe("redirects (spec 11)", () => {
  it("are all 301 and cover the old URLs, the blog included", async () => {
    const rules = (await config.redirects!()) as Array<{ source: string; destination: string; statusCode?: number }>;
    expect(rules.every((r) => r.statusCode === 301)).toBe(true);
    const map = Object.fromEntries(rules.map((r) => [r.source.replace("{/}?", ""), r.destination]));
    expect(map["/projects/dream-ville-apartment-at-hyderabad"]).toBe("/projects/dream-ville");
    expect(map["/projects/biophilic-workspace-hyderabad"]).toBe("/projects/biophilic-workspace");
    expect(map["/projects/woxsen-fine-dining-curated-dining-experience-hyderabad"]).toBe("/projects/woxsen-curated-dining");
    expect(map["/projects/apartment-at-hillridge-springs-hyderabad"]).toBe("/projects/hillridge-springs-apartment");
    expect(map["/awards-honours"]).toBe("/recognitions/awards");
    expect(map["/contacts"]).toBe("/contact");
    expect(map["/blog"]).toBe("/");
    expect(map["/blog/:path*"]).toBe("/");
  });
});
