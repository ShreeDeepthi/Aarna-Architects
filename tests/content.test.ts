import { describe, expect, it } from "vitest";
import raw from "@/content/testimonials.json";
import { projects, selectedSlugs } from "@/lib/content/projects";
import { oldProjectContent } from "@/lib/content/old-projects";
import { newProjectMedia } from "@/lib/content/new-project-media";
import { existsSync } from "node:fs";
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

  it("links only to project pages that exist; Elegance stays unlinked", () => {
    for (const t of testimonials) {
      if (t.projectSlug) expect(projects.some((p) => p.slug === t.projectSlug)).toBe(true);
    }
    expect(testimonials.find((t) => t.id === "elegance")!.projectSlug).toBeUndefined();
    expect(testimonials.find((t) => t.id === "tellapur")!.projectSlug).toBe("villa-at-tellapur");
  });

  it("defaults the featured testimonial to the first by order", () => {
    const v = visibleTestimonials();
    expect(v[0]!.featured).toBe(true);
    expect(v.filter((t) => t.featured)).toHaveLength(1);
    expect(v[0]!.order).toBe(Math.min(...v.map((t) => t.order)));
  });

  it("has all 10 testimonials (the last four were recovered from the old site), verbatim", () => {
    expect(testimonials).toHaveLength(10);
    const cosmos = testimonials.find((x) => x.id === "cosmos")!;
    expect(cosmos.paragraphs[0]).toContain("lt’s rare treat"); // client typo kept
    expect(cosmos.projectSlug).toBe("apartment-at-madhapur");
    expect(visibleTestimonials()).toHaveLength(9); // The Peak stays hidden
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

  it("uses the client-confirmed issue 112 for Neptune Glitz Dec 2023, with no confirm flag", () => {
    const p = publications.find((x) => x.date === "December 2023")!;
    expect(p.issue).toContain("112");
    expect(p.confirm).toBeUndefined();
  });

  it("has unique slugs and the six selected works exist", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    expect(selectedSlugs).toHaveLength(6);
    for (const s of selectedSlugs) expect(projects.some((p) => p.slug === s)).toBe(true);
  });

  it("covers every redirect target in the spec (section 11) with a real project page", () => {
    for (const slug of ["dream-ville", "atri-consultancy", "woxsen-curated-dining", "hillridge-springs-apartment"]) {
      expect(projects.some((p) => p.slug === slug)).toBe(true);
    }
  });
});

describe("recovered old-site project text", () => {
  it("is attached to the right projects, with the client's area figures", () => {
    const by = (s: string) => projects.find((p) => p.slug === s)!;
    expect(by("aikyam").brief).toContain("The home we were tasked to design");
    expect(by("aikyam").sections?.[0]?.body.length).toBeGreaterThan(3000);
    expect(by("apartment-at-cosmos-hitech-city").area).toBe("1600 sq.ft");
    expect(by("villa-at-madinaguda").area).toBe("3500 sqft");
    expect(by("jenugudu").area).toBe("2500 sqft");
    expect(by("jenugudu").brief).not.toContain("OLYMPUS"); // image caption noise removed
  });
  it("carries no injected links or spam", () => {
    const blob = JSON.stringify(oldProjectContent).toLowerCase();
    for (const bad of ["http", "vavada", "casino", "fundlence"]) expect(blob).not.toContain(bad);
  });
});

describe("new projects with photographs", () => {
  it("only reference image files that exist, each with descriptive alt text", () => {
    for (const [slug, m] of Object.entries(newProjectMedia)) {
      expect(projects.some((p) => p.slug === slug)).toBe(true);
      for (const item of [m.hero, ...m.gallery.map((g) => g.media)]) {
        expect(existsSync(new URL("../public" + item.poster!.src, import.meta.url))).toBe(true);
        expect(item.alt.length).toBeGreaterThan(15);
      }
    }
  });
  it("adds the three new projects, each with photographs", () => {
    for (const s of ["home-in-a-mango-orchard", "sthree-shakthi-hastakala", "sai-green-mobility-office"]) {
      expect(projects.some((p) => p.slug === s)).toBe(true);
    }
    for (const s of ["home-in-a-mango-orchard", "sthree-shakthi-hastakala", "sai-green-mobility-office"]) {
      expect(projects.find((p) => p.slug === s)!.hero.poster).toBeDefined();
    }
  });
});

describe("redirects (spec 11)", () => {
  it("are all 301 and cover the old URLs, the blog included", async () => {
    const rules = (await config.redirects!()) as Array<{ source: string; destination: string; statusCode?: number }>;
    expect(rules.every((r) => r.statusCode === 301)).toBe(true);
    const map = Object.fromEntries(rules.map((r) => [r.source.replace("{/}?", ""), r.destination]));
    expect(map["/projects/dream-ville-apartment-at-hyderabad"]).toBe("/projects/dream-ville");
    expect(map["/projects/biophilic-workspace-hyderabad"]).toBe("/projects/atri-consultancy");
    expect(map["/projects/woxsen-fine-dining-curated-dining-experience-hyderabad"]).toBe("/projects/woxsen-curated-dining");
    expect(map["/projects/apartment-at-hillridge-springs-hyderabad"]).toBe("/projects/hillridge-springs-apartment");
    expect(map["/awards-honours"]).toBe("/recognitions/awards");
    expect(map["/contacts"]).toBe("/contact");
    expect(map["/blog"]).toBe("/");
    expect(map["/blog/:path*"]).toBe("/");
    // every other old project address resolves to a real new project page
    for (const [from, to] of Object.entries(map)) {
      if (from.startsWith("/projects/") && to.startsWith("/projects/")) expect(projects.some((p) => "/projects/" + p.slug === to)).toBe(true);
    }
    expect(map["/projects/jenugudu-mysore-independent-multi-user-residence"]).toBe("/projects/jenugudu");
    expect(map["/our-team"]).toBe("/about/team");
  });
});

describe("project descriptions", () => {
  it("gives every project that has pictures a description", () => {
    expect(projects.filter((p) => p.hero.poster && !p.brief).map((p) => p.slug)).toEqual([]);
  });
});
