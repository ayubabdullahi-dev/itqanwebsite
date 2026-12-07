import "server-only";

import type { MediaItem, MediaListResponse, ProductCategory } from "@itqaan/shared";

import { api } from "@/lib/admin/api";
import { ALL_SERVICES } from "@/lib/services";

export type ServiceOption = { slug: string; title: string };

/** Everything the product form needs besides the product itself. */
export async function loadProductFormData(token: string | undefined) {
  const [categories, media] = await Promise.all([
    api<{ items: ProductCategory[] }>("/admin/product-categories", { accessToken: token }),
    api<MediaListResponse>("/admin/media?purpose=CONTENT&pageSize=100", { accessToken: token }),
  ]);
  if (!categories.ok) return { ok: false as const, error: categories.error.message };
  if (!media.ok) return { ok: false as const, error: media.error.message };
  return {
    ok: true as const,
    categories: categories.data.items,
    media: media.data.items as MediaItem[],
    services: ALL_SERVICES.map((s) => ({ slug: s.slug, title: s.title })) satisfies ServiceOption[],
  };
}
