"use server";

import { updateTag } from "next/cache";

import {
  productCategoryInputSchema,
  productInputSchema,
  type Product,
  type ProductCategory,
  type ProductCategoryInput,
  type ProductInput,
} from "@itqaan/shared";

import { api } from "@/lib/admin/api";
import { accessToken } from "@/lib/admin/session";
import { PRODUCTS_CACHE_TAG } from "@/lib/products";

export type FieldError = { path: string; message: string };
export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string; fields?: FieldError[] };

const SIGNED_OUT = { ok: false, error: "Your session has ended. Please sign in again." } as const;

function invalid(issues: { path: PropertyKey[]; message: string }[]): ActionResult<never> {
  return {
    ok: false,
    error: "Some fields need attention.",
    fields: issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })),
  };
}

/**
 * Product and category changes. The API checks permissions (editors and
 * admins; only admins delete); each change clears the website's products
 * cache so pages, menus and the footer update immediately.
 */
export async function saveProductAction(id: string | null, input: ProductInput): Promise<ActionResult<Product>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues);

  const result = await api<{ item: Product }>(id ? `/admin/products/${encodeURIComponent(id)}` : "/admin/products", {
    method: id ? "PUT" : "POST",
    body: parsed.data,
    accessToken: token,
  });
  if (!result.ok) return { ok: false, error: result.error.message, fields: result.error.details };
  updateTag(PRODUCTS_CACHE_TAG);
  return { ok: true, data: result.data.item };
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const result = await api(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE", accessToken: token });
  if (!result.ok) return { ok: false, error: result.error.message };
  updateTag(PRODUCTS_CACHE_TAG);
  return { ok: true, data: undefined };
}

/** Category rows as the category manager shows them. */
export type CategoryRowResult = { id: string; name: string; slug: string; sortOrder: number; count: number; color?: string };

export async function saveCategoryAction(id: string | null, input: ProductCategoryInput): Promise<ActionResult<CategoryRowResult>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const parsed = productCategoryInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues);

  const result = await api<{ item: ProductCategory }>(id ? `/admin/product-categories/${encodeURIComponent(id)}` : "/admin/product-categories", {
    method: id ? "PUT" : "POST",
    body: parsed.data,
    accessToken: token,
  });
  if (!result.ok) return { ok: false, error: result.error.message, fields: result.error.details };
  updateTag(PRODUCTS_CACHE_TAG);
  const { productCount, ...row } = result.data.item;
  return { ok: true, data: { ...row, count: productCount } };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const result = await api(`/admin/product-categories/${encodeURIComponent(id)}`, { method: "DELETE", accessToken: token });
  if (!result.ok) return { ok: false, error: result.error.message };
  updateTag(PRODUCTS_CACHE_TAG);
  return { ok: true, data: undefined };
}
