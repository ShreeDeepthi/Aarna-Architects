import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Parses the real tokens out of app/globals.css so the test can never drift from the source of truth.
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";

const token = (name: string): string => {
  if (name === "white") return "#ffffff";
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
  it("defines every token the design uses", () => {
    for (const t of ["ink", "charcoal", "slate", "body", "snow", "ghost", "line", "gold-200", "gold-400", "gold-600", "gold-700"]) {
      expect(token(t)).toMatch(/^#/);
    }
  });

  describe("body and heading text >= 4.5:1", () => {
    it.each([
      ["body", "white"],
      ["body", "snow"],
      ["ink", "white"],
      ["ink", "snow"],
      ["white", "slate"], // nav and header text
      ["white", "charcoal"], // footer / side panel
      ["white", "ink"],
    ])("%s on %s", (fg, bg) => {
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe("tan", () => {
    it("tan text at body size on white (gold-700) is >= 4.5:1", () => {
      expect(ratio("gold-700", "white")).toBeGreaterThanOrEqual(4.5);
    });
    it("the accent word in headings (gold-600, large text) is >= 3:1 on white", () => {
      expect(ratio("gold-600", "white")).toBeGreaterThanOrEqual(3);
    });
    it("tan text on the dark header and panels (gold-200) is >= 4.5:1", () => {
      expect(ratio("gold-200", "slate")).toBeGreaterThanOrEqual(4.5);
      expect(ratio("gold-200", "charcoal")).toBeGreaterThanOrEqual(4.5);
    });
    it("the reference's exact tan (gold-400) is for lines, borders, icons and large type only: it fails as text on white", () => {
      expect(ratio("gold-400", "white")).toBeLessThan(3);
    });
    it("gold-400 clears 3:1 against charcoal for icons and underlines on dark", () => {
      expect(ratio("gold-400", "charcoal")).toBeGreaterThanOrEqual(3);
    });
  });

  it("the watermark letters are decorative only (they are aria-hidden and intentionally pale)", () => {
    expect(ratio("ghost", "white")).toBeLessThan(1.3);
  });
});
