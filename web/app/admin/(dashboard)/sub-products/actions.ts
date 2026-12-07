"use server";

import { updateTag } from "next/cache";

import { subProductInputSchema, type SubProduct, type SubProductInput } from "@itqaan/shared";

import type { ActionResult } from "@/app/admin/(dashboard)/products/actions";
import { api } from "@/lib/admin/api";
import { accessToken } from "@/lib/admin/session";
import { PRODUCTS_CACHE_TAG } from "@/lib/products";

const SIGNED_OUT = { ok: false, error: "Your session has ended. Please sign in again." } as const;

/**
 * Module (sub-product) changes. Modules are published with their product, so
 * each change clears the website's products cache.
 */
export async function saveModuleAction(id: string | null, input: SubProductInput): Promise<ActionResult<SubProduct>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const parsed = subProductInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some fields need attention.",
      fields: parsed.error.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })),
    };
  }
  const result = await api<{ item: SubProduct }>(id ? `/admin/sub-products/${encodeURIComponent(id)}` : "/admin/sub-products", {
    method: id ? "PUT" : "POST",
    body: parsed.data,
    accessToken: token,
  });
  if (!result.ok) return { ok: false, error: result.error.message, fields: result.error.details };
  updateTag(PRODUCTS_CACHE_TAG);
  return { ok: true, data: result.data.item };
}

export async function deleteModuleAction(id: string): Promise<ActionResult> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const result = await api(`/admin/sub-products/${encodeURIComponent(id)}`, { method: "DELETE", accessToken: token });
  if (!result.ok) return { ok: false, error: result.error.message };
  updateTag(PRODUCTS_CACHE_TAG);
  return { ok: true, data: undefined };
}
