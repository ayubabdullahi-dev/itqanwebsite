"use server";

import { updateTag } from "next/cache";

import { updateBrandSchema, type BrandSettings, type UpdateBrandInput } from "@itqaan/shared";

import { api } from "@/lib/admin/api";
import { accessToken } from "@/lib/admin/session";
import { BRAND_CACHE_TAG } from "@/lib/brand-settings";

export type SaveBrandResult = { ok: true; data: BrandSettings } | { ok: false; error: string };

/**
 * Saves Brand Identity Settings through the API (which allows administrators
 * only), then clears the brand cache so the website and dashboard show the
 * new colours and logo on their next request.
 */
export async function saveBrandAction(input: UpdateBrandInput): Promise<SaveBrandResult> {
  const token = await accessToken();
  if (!token) return { ok: false, error: "Your session has ended. Please sign in again." };

  const parsed = updateBrandSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the colours and logos" };

  const result = await api<BrandSettings>("/admin/brand", { method: "PUT", body: parsed.data, accessToken: token });
  if (!result.ok) return { ok: false, error: result.error.details?.[0]?.message ?? result.error.message };

  updateTag(BRAND_CACHE_TAG);
  return { ok: true, data: result.data };
}
