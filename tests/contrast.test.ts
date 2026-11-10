import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Parses the real tokens out of app/globals.css so the test can never drift from the source of truth.
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";

const token = (name: string): string => {
  const m = theme.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m?.[1]) throw new Error(`token ${name} not found in @theme`);
  return m[1];
};

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(token(a)), lum(token(b))].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

describe("token contrast (WCAG 2.2 AA)", () => {
  it("defines every spec colour", () => {
    for (const t of ["forest-950", "forest-900", "forest-800", "forest-700", "moss-500", "sage-300", "mist-100", "bone-50", "clay-500", "brass-400"]) {
      expect(token(t)).toMatch(/^#/);
    }
  });

  describe("body text >= 4.5:1", () => {
    it.each([
      ["bone-50", "forest-950"],
      ["bone-50", "forest-900"],
      ["bone-50", "forest-800"],
      ["forest-900", "bone-50"],
      ["forest-900", "mist-100"],
      ["sage-300", "forest-950"], // secondary text on dark
    ])("%s on %s", (fg, bg) => {
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe("brass is for dark sections only", () => {
    it("brass-400 text/numerals on forest-950 and forest-900 >= 4.5:1", () => {
      expect(ratio("brass-400", "forest-950")).toBeGreaterThanOrEqual(4.5);
      expect(ratio("brass-400", "forest-900")).toBeGreaterThanOrEqual(4.5);
    });
    it("brass-400 on bone-50 stays below 3:1, so it must never be used for text or focus on light", () => {
      expect(ratio("brass-400", "bone-50")).toBeLessThan(3);
    });
    it("focus ring on light is forest-900 (>= 3:1 on bone-50 and mist-100)", () => {
      expect(ratio("forest-900", "bone-50")).toBeGreaterThanOrEqual(3);
      expect(ratio("forest-900", "mist-100")).toBeGreaterThanOrEqual(3);
    });
    it("focus ring on dark is brass-400 (>= 3:1 on forest-950 and forest-900)", () => {
      expect(ratio("brass-400", "forest-950")).toBeGreaterThanOrEqual(3);
      expect(ratio("brass-400", "forest-900")).toBeGreaterThanOrEqual(3);
    });
  });

  describe("clay is large-text / decorative only", () => {
    it("clay-500 is below 4.5:1 on bone-50 and forest-950, so body text must not use it", () => {
      expect(ratio("clay-500", "bone-50")).toBeLessThan(4.5);
      expect(ratio("clay-500", "forest-950")).toBeLessThan(4.5);
    });
    it("clay-500 clears 3:1 (large text, >= 24px) on bone-50 and forest-950", () => {
      expect(ratio("clay-500", "bone-50")).toBeGreaterThanOrEqual(3);
      expect(ratio("clay-500", "forest-950")).toBeGreaterThanOrEqual(3);
    });
    it("clay underline (non-text, 1px) vs. bone-50 is >= 3:1", () => {
      expect(ratio("clay-500", "bone-50")).toBeGreaterThanOrEqual(3);
    });
  });
});
