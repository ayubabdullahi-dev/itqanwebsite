import "server-only";

import type { MediaItem, MediaListResponse, ProductListItem } from "@itqaan/shared";

import { api } from "@/lib/admin/api";

/** Products and content images for the module form. */
export async function loadModuleFormData(token: string | undefined) {
  const [products, media] = await Promise.all([
    api<{ items: ProductListItem[] }>("/admin/products", { accessToken: token }),
    api<MediaListResponse>("/admin/media?purpose=CONTENT&pageSize=100", { accessToken: token }),
  ]);
  if (!products.ok) return { ok: false as const, error: products.error.message };
  if (!media.ok) return { ok: false as const, error: media.error.message };
  return { ok: true as const, products: products.data.items, media: media.data.items as MediaItem[] };
}
