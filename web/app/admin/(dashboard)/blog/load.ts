import "server-only";

import type { BlogCategory, MediaItem, MediaListResponse } from "@itqaan/shared";

import { api } from "@/lib/admin/api";

/** Categories and content images for the post form. */
export async function loadPostFormData(token: string | undefined) {
  const [categories, media] = await Promise.all([
    api<{ items: BlogCategory[] }>("/admin/blog-categories", { accessToken: token }),
    api<MediaListResponse>("/admin/media?purpose=CONTENT&pageSize=100", { accessToken: token }),
  ]);
  if (!categories.ok) return { ok: false as const, error: categories.error.message };
  if (!media.ok) return { ok: false as const, error: media.error.message };
  return { ok: true as const, categories: categories.data.items, media: media.data.items as MediaItem[] };
}
