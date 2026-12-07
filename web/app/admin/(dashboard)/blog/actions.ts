"use server";

import { updateTag } from "next/cache";

import {
  blogCategoryInputSchema,
  blogPostInputSchema,
  type BlogCategory,
  type BlogCategoryInput,
  type BlogPost,
  type BlogPostInput,
} from "@itqaan/shared";

import type { ActionResult, CategoryRowResult } from "@/app/admin/(dashboard)/products/actions";
import { api } from "@/lib/admin/api";
import { accessToken } from "@/lib/admin/session";
import { BLOG_CACHE_TAG } from "@/lib/blog";

const SIGNED_OUT = { ok: false, error: "Your session has ended. Please sign in again." } as const;

const invalid = (issues: { path: PropertyKey[]; message: string }[]) => ({
  ok: false as const,
  error: "Some fields need attention.",
  fields: issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })),
});

/** Blog changes. The API checks permissions; each change clears the website's blog cache. */
export async function savePostAction(id: string | null, input: BlogPostInput): Promise<ActionResult<BlogPost>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const parsed = blogPostInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues);
  const result = await api<{ item: BlogPost }>(id ? `/admin/blog-posts/${encodeURIComponent(id)}` : "/admin/blog-posts", {
    method: id ? "PUT" : "POST",
    body: parsed.data,
    accessToken: token,
  });
  if (!result.ok) return { ok: false, error: result.error.message, fields: result.error.details };
  updateTag(BLOG_CACHE_TAG);
  return { ok: true, data: result.data.item };
}

export async function deletePostAction(id: string): Promise<ActionResult> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const result = await api(`/admin/blog-posts/${encodeURIComponent(id)}`, { method: "DELETE", accessToken: token });
  if (!result.ok) return { ok: false, error: result.error.message };
  updateTag(BLOG_CACHE_TAG);
  return { ok: true, data: undefined };
}

export async function saveBlogCategoryAction(
  id: string | null,
  input: Omit<BlogCategoryInput, "color"> & { color?: string }
): Promise<ActionResult<CategoryRowResult>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const parsed = blogCategoryInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues);
  const result = await api<{ item: BlogCategory }>(id ? `/admin/blog-categories/${encodeURIComponent(id)}` : "/admin/blog-categories", {
    method: id ? "PUT" : "POST",
    body: parsed.data,
    accessToken: token,
  });
  if (!result.ok) return { ok: false, error: result.error.message, fields: result.error.details };
  updateTag(BLOG_CACHE_TAG);
  const { postCount, ...row } = result.data.item;
  return { ok: true, data: { ...row, count: postCount } };
}

export async function deleteBlogCategoryAction(id: string): Promise<ActionResult> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const result = await api(`/admin/blog-categories/${encodeURIComponent(id)}`, { method: "DELETE", accessToken: token });
  if (!result.ok) return { ok: false, error: result.error.message };
  updateTag(BLOG_CACHE_TAG);
  return { ok: true, data: undefined };
}
