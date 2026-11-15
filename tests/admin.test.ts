import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mergeProjects, mergeTestimonials, slugify, listAdminProjects } from "@/lib/content/admin-merge";
import { projects } from "@/lib/content/projects";
import { testimonials } from "@/lib/content/static";
import { SESSION_TTL_MS, adminConfigured, checkCredentials, makeToken, verifyToken } from "@/lib/server/admin-token";

const saved = { ...process.env };
beforeEach(() => {
  process.env.ADMIN_USERNAME = "owner";
  process.env.ADMIN_PASSWORD = "correct horse battery";
  delete process.env.ADMIN_SESSION_SECRET;
});
afterEach(() => {
  process.env = { ...saved };
});

describe("admin sign-in", () => {
  it("is off until both username and password are set", () => {
    delete process.env.ADMIN_PASSWORD;
    expect(adminConfigured()).toBe(false);
    expect(checkCredentials("owner", "")).toBe(false);
    expect(verifyToken(makeToken())).toBe(false);
  });
  it("accepts only the exact credentials", () => {
    expect(checkCredentials("owner", "correct horse battery")).toBe(true);
    expect(checkCredentials("owner", "wrong")).toBe(false);
    expect(checkCredentials("Owner", "correct horse battery")).toBe(false);
  });
  it("verifies a fresh token and rejects expired, tampered, and malformed ones", () => {
    const now = Date.now();
    const t = makeToken(now);
    expect(verifyToken(t, now + 1000)).toBe(true);
    expect(verifyToken(t, now + SESSION_TTL_MS + 1)).toBe(false);
    const [v, exp, mac] = t.split(".");
    expect(verifyToken(`${v}.${Number(exp) + 99999}.${mac}`, now)).toBe(false);
    expect(verifyToken(`${v}.${exp}.${"0".repeat(mac!.length)}`, now)).toBe(false);
    expect(verifyToken("garbage", now)).toBe(false);
    expect(verifyToken(undefined, now)).toBe(false);
  });
  it("invalidates old sessions when the password changes", () => {
    const t = makeToken();
    process.env.ADMIN_PASSWORD = "something else entirely";
    expect(verifyToken(t)).toBe(false);
  });
});

describe("admin content merge", () => {
  it("slugifies titles", () => {
    expect(slugify("Café & Co. — House #2")).toBe("cafe-and-co-house-2");
  });
  it("leaves built-in content alone with no records", () => {
    expect(mergeProjects(projects, []).map((p) => p.slug)).toEqual(projects.map((p) => p.slug));
  });
  it("adds, edits, and hides projects", () => {
    const first = projects[0]!;
    const out = mergeProjects(projects, [
      { key: "brand-new", deleted: false, data: { title: "Brand New", category: "commercial", location: "Hyderabad", brief: "Hello" } },
      { key: first.slug, deleted: false, data: { title: "Renamed", category: first.category, location: "Elsewhere" } },
      { key: projects[1]!.slug, deleted: true, data: {} },
    ]);
    expect(out.find((p) => p.slug === "brand-new")?.title).toBe("Brand New");
    expect(out.find((p) => p.slug === first.slug)?.title).toBe("Renamed");
    expect(out.some((p) => p.slug === projects[1]!.slug)).toBe(false);
    const list = listAdminProjects(projects, [{ key: projects[1]!.slug, deleted: true, data: {} }]);
    expect(list.find((i) => i.key === projects[1]!.slug)?.hidden).toBe(true);
  });
  it("adds and hides testimonials and keeps exactly one featured", () => {
    const out = mergeTestimonials(testimonials, [
      { key: "new-one", deleted: false, data: { author: "A. Client", project: "House", paragraphs: ["Lovely."], order: -1, featured: true } },
      { key: testimonials[0]!.id, deleted: true, data: {} },
    ]);
    expect(out[0]!.id).toBe("new-one");
    expect(out.filter((t) => t.featured)).toHaveLength(1);
    expect(out.some((t) => t.id === testimonials[0]!.id)).toBe(false);
  });
});
