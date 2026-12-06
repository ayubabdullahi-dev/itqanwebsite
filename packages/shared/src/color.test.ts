import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { BRAND_COLOR_DEFAULTS, INK } from "./brand.js";
import { WCAG_AA, contrastRatio, hexColorSchema, readableForeground, relativeLuminance } from "./color.js";

describe("hexColorSchema", () => {
  it("accepts #RRGGBB in any case and normalises to upper case", () => {
    expect(hexColorSchema.parse(" #425aa8 ")).toBe("#425AA8");
  });

  it.each(["425AA8", "#425AA", "#425AA8F", "#GGGGGG", "red", "rgb(0,0,0)", "#425AA8;}body{"])(
    "rejects %s",
    (value) => {
      expect(hexColorSchema.safeParse(value).success).toBe(false);
    }
  );
});

describe("contrast helpers", () => {
  it("matches known WCAG values", () => {
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1);
    expect(relativeLuminance("#000000")).toBeCloseTo(0);
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21);
    expect(contrastRatio("#777777", "#FFFFFF")).toBeCloseTo(4.48, 2);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#425AA8", "#FFFFFF")).toBeCloseTo(contrastRatio("#FFFFFF", "#425AA8"));
  });

  it("picks readable text for the approved brand colours", () => {
    expect(readableForeground(BRAND_COLOR_DEFAULTS.primary)).toBe("#FFFFFF");
    expect(readableForeground(BRAND_COLOR_DEFAULTS.secondary)).toBe(INK);
    expect(readableForeground(BRAND_COLOR_DEFAULTS.accent)).toBe("#FFFFFF");
  });

  it("gives the approved defaults AA contrast with their text colour", () => {
    for (const colour of Object.values(BRAND_COLOR_DEFAULTS)) {
      expect(contrastRatio(colour, readableForeground(colour))).toBeGreaterThanOrEqual(WCAG_AA.normalText);
    }
  });
});

describe("brand defaults", () => {
  it("match the website's CSS defaults (web/app/theme/brand.css)", () => {
    const css = readFileSync(fileURLToPath(new URL("../../../web/app/theme/brand.css", import.meta.url)), "utf8");
    const value = (name: string) => css.match(new RegExp(`--brand-${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1]?.toUpperCase();
    expect(value("primary")).toBe(BRAND_COLOR_DEFAULTS.primary);
    expect(value("secondary")).toBe(BRAND_COLOR_DEFAULTS.secondary);
    expect(value("accent")).toBe(BRAND_COLOR_DEFAULTS.accent);
  });
});
