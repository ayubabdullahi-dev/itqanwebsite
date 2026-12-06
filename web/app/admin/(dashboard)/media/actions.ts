"use server";

import { MEDIA_PURPOSES, altTextSchema, type MediaItem } from "@itqaan/shared";

import { api, apiUpload } from "@/lib/admin/api";
import { accessToken } from "@/lib/admin/session";

export type MediaActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

const SIGNED_OUT: MediaActionResult<never> = { ok: false, error: "Your session has ended. Please sign in again." };

/**
 * Upload one image. Each Server Action authorises itself by forwarding the
 * signed-in user's token; the API decides what that user may do.
 */
export async function uploadMediaAction(form: FormData): Promise<MediaActionResult<MediaItem>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image to upload." };

  const purpose = String(form.get("purpose") ?? "CONTENT");
  const outgoing = new FormData();
  outgoing.set("file", file, file.name);
  outgoing.set("purpose", (MEDIA_PURPOSES as readonly string[]).includes(purpose) ? purpose : "CONTENT");
  outgoing.set("altText", String(form.get("altText") ?? ""));

  const result = await apiUpload<{ item: MediaItem }>("/admin/media", outgoing, token);
  return result.ok ? { ok: true, data: result.data.item } : { ok: false, error: result.error.message };
}

export async function updateAltTextAction(id: string, altText: string): Promise<MediaActionResult<MediaItem>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const parsed = altTextSchema.safeParse(altText);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid alt text" };
  const result = await api<{ item: MediaItem }>(`/admin/media/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { altText: parsed.data },
    accessToken: token,
  });
  return result.ok ? { ok: true, data: result.data.item } : { ok: false, error: result.error.message };
}

export async function deleteMediaAction(id: string): Promise<MediaActionResult> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const result = await api(`/admin/media/${encodeURIComponent(id)}`, { method: "DELETE", accessToken: token });
  return result.ok ? { ok: true, data: undefined } : { ok: false, error: result.error.message };
}
