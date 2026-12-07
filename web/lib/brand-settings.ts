import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import { brandForegrounds, defaultBrandSettings, hexColorSchema, type BrandSettings } from "@itqaan/shared";

import { apiBaseUrl } from "@/lib/admin/config";

/** Cache tag cleared by the dashboard when an administrator saves Brand Identity Settings. */
export const BRAND_CACHE_TAG = "brand-settings";

const logoSchema = z
  .object({
    id: z.string(),
    url: z.url({ protocol: /^https?$/ }),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    altText: z.string(),
  })
  .nullable();

/**
 * Re-validates what the API returns before it is written into a <style> tag
 * and image tags, so a bad value can never inject CSS or markup.
 */
const brandResponseSchema = z.object({
  colors: z.object({ primary: hexColorSchema, secondary: hexColorSchema, accent: hexColorSchema }),
  logo: logoSchema,
  logoDark: logoSchema,
  updatedAt: z.string().nullable(),
  updatedBy: z.object({ name: z.string() }).nullable(),
});

/**
 * Brand identity for the website and dashboard: colours and logos saved in
 * Admin → Brand identity. Cached across requests and refreshed immediately on
 * save (BRAND_CACHE_TAG). If the API can't be reached, the approved defaults
 * are used and checked again within minutes.
 */
export async function getBrandSettings(): Promise<BrandSettings> {
  "use cache";
  cacheTag(BRAND_CACHE_TAG);
  try {
    const response = await fetch(`${apiBaseUrl()}/api/brand`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const parsed = brandResponseSchema.parse(await response.json());
    cacheLife("hours");
    return { ...parsed, foregrounds: brandForegrounds(parsed.colors) };
  } catch (error) {
    console.warn(`[brand] Using default brand settings: ${error instanceof Error ? error.message : String(error)}`);
    cacheLife("minutes");
    return defaultBrandSettings();
  }
}

/** CSS that applies saved brand colours over the defaults in app/theme/brand.css. */
export function brandCss({ colors, foregrounds }: Pick<BrandSettings, "colors" | "foregrounds">): string {
  // :root:root outranks brand.css's :root wherever the stylesheets are ordered.
  return `:root:root{--brand-primary:${colors.primary};--brand-secondary:${colors.secondary};--brand-accent:${colors.accent};--brand-primary-foreground:${foregrounds.primary};--brand-secondary-foreground:${foregrounds.secondary};--brand-accent-foreground:${foregrounds.accent}}`;
}
