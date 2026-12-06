import { describe, expect, it } from "vitest";

import { BRAND_COLOR_DEFAULTS } from "./brand.ts";
import { checkBrandContrast, defaultBrandSettings, updateBrandSchema } from "./brand-settings.ts";

describe("brand settings", () => {
  it("defaults to the approved colours with readable text on each", () => {
    const d = defaultBrandSettings();
    expect(d.colors).toEqual(BRAND_COLOR_DEFAULTS);
    expect(d.foregrounds).toEqual({ primary: "#FFFFFF", secondary: "#0E1B3D", accent: "#FFFFFF" });
    expect(d.logo).toBeNull();
  });

  it("passes the default colours on every check", () => {
    expect(checkBrandContrast(BRAND_COLOR_DEFAULTS).map((c) => c.level)).toEqual(["ok", "ok", "ok", "ok"]);
  });

  it("flags a pale primary that would make links unreadable", () => {
    const checks = checkBrandContrast({ ...BRAND_COLOR_DEFAULTS, primary: "#9DB4FF" });
    expect(checks.find((c) => c.key === "primaryText")?.level).toBe("low");
    // Text on the colour itself switches to dark ink and stays readable.
    expect(checks.find((c) => c.key === "primary")?.level).toBe("ok");
  });

  it("never lets text on a brand colour drop below about 4:1", () => {
    for (let v = 0; v <= 255; v += 5) {
      const hex = `#${v.toString(16).padStart(2, "0").repeat(3)}`.toUpperCase();
      const [primary] = checkBrandContrast({ ...BRAND_COLOR_DEFAULTS, primary: hex });
      expect(primary!.ratio).toBeGreaterThan(4);
    }
  });

  it("validates and normalises input", () => {
    const parsed = updateBrandSchema.parse({ colors: { primary: "#425aa8", secondary: " #a9cf38 ", accent: "#0e1b3d" }, logoId: null, logoDarkId: null });
    expect(parsed.colors).toEqual(BRAND_COLOR_DEFAULTS);
    expect(updateBrandSchema.safeParse({ colors: { primary: "red", secondary: "#A9CF38", accent: "#0E1B3D" }, logoId: null, logoDarkId: null }).success).toBe(false);
    expect(updateBrandSchema.safeParse({ colors: BRAND_COLOR_DEFAULTS, logoId: "../etc", logoDarkId: null }).success).toBe(false);
  });
});
