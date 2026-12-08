"use server";

import { updateTag } from "next/cache";

import { partnerInputSchema, type Partner, type PartnerInput } from "@itqaan/shared";

import { api } from "@/lib/admin/api";
import { accessToken } from "@/lib/admin/session";
import { PARTNERS_CACHE_TAG } from "@/lib/partners";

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

export async function savePartnerAction(id: string | null, input: PartnerInput): Promise<ActionResult<Partner>> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const parsed = partnerInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues);

  const result = await api<{ item: Partner }>(id ? `/admin/partners/${encodeURIComponent(id)}` : "/admin/partners", {
    method: id ? "PUT" : "POST",
    body: parsed.data,
    accessToken: token,
  });
  if (!result.ok) return { ok: false, error: result.error.message, fields: result.error.details };
  updateTag(PARTNERS_CACHE_TAG);
  return { ok: true, data: result.data.item };
}

export async function deletePartnerAction(id: string): Promise<ActionResult> {
  const token = await accessToken();
  if (!token) return SIGNED_OUT;
  const result = await api(`/admin/partners/${encodeURIComponent(id)}`, { method: "DELETE", accessToken: token });
  if (!result.ok) return { ok: false, error: result.error.message };
  updateTag(PARTNERS_CACHE_TAG);
  return { ok: true, data: undefined };
}