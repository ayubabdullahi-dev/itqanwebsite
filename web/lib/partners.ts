import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { type PartnerRow, type PublicPartner } from "@itqaan/shared";

import { apiBaseUrl } from "@/lib/admin/config";

export const PARTNERS_CACHE_TAG = "partners";

export type PartnerCard = PublicPartner & { logoOptimize: boolean };

function withOptimize(partner: PublicPartner): PartnerCard {
  const base = process.env.MEDIA_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  const logoOptimize = Boolean(partner.logo && base && partner.logo.url.startsWith(`${base}/media/`));
  return { ...partner, logoOptimize };
}

async function fetchPublished(): Promise<PublicPartner[]> {
  "use cache";
  cacheTag(PARTNERS_CACHE_TAG);
  cacheLife("hours");

  const res = await fetch(`${apiBaseUrl()}/partners`, { next: { tags: [PARTNERS_CACHE_TAG] } });
  if (!res.ok) return [];
  const body = (await res.json()) as { items: PublicPartner[] };
  return body.items ?? [];
}

/** Published partners for the homepage marquee, grouped into row 1 and row 2. */
export async function getPartnerRows(): Promise<PartnerCard[][]> {
  const items = (await fetchPublished()).map(withOptimize);
  const rows: PartnerRow[] = [1, 2];
  return rows.map((row) => items.filter((p) => p.row === row)).filter((group) => group.length > 0);
}