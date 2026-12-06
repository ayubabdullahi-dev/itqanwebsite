/**
 * Approved ITQAAN brand colour defaults (Phase 0, decision D1).
 *
 * Used by the API (database seed and "Reset to defaults" in Brand Identity
 * Settings) and, later, by the dashboard. The website's CSS defaults live in
 * web/app/theme/brand.css; a test in this package checks the two stay equal.
 */
export const BRAND_COLOR_DEFAULTS = {
  primary: "#425AA8",
  secondary: "#A9CF38",
  accent: "#0E1B3D",
} as const;

export type BrandColorKey = keyof typeof BRAND_COLOR_DEFAULTS;

/**
 * Neutral ink (decision D1b): the readable dark text colour. Not a brand
 * colour, so it does not change when the Accent is edited.
 */
export const INK = "#0E1B3D";
