import { z } from "zod";

const idSchema = z.string().regex(/^[a-z0-9]{10,40}$/, "Invalid id");

export const PARTNER_ROWS = [1, 2] as const;
export type PartnerRow = (typeof PARTNER_ROWS)[number];

/** Logo image as returned by the API (from the media library / Supabase). */
export type PartnerLogo = {
  mediaId: string;
  url: string;
  width: number;
  height: number;
  altText: string;
  blurDataUrl: string;
};

export type Partner = {
  id: string;
  name: string;
  tagline: string;
  websiteUrl: string | null;
  row: PartnerRow;
  sortOrder: number;
  isPublished: boolean;
  logo: PartnerLogo | null;
  createdAt: string;
  updatedAt: string;
};

/** Public list items (published partners only). */
export type PublicPartner = Pick<Partner, "id" | "name" | "tagline" | "websiteUrl" | "row" | "sortOrder" | "logo">;

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Use a full web address starting with http:// or https://")
  .transform((v) => (v === "" ? null : v));

export const partnerInputSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80, "Keep the name under 80 characters"),
  tagline: z.string().trim().max(120, "Keep the tagline under 120 characters").default(""),
  websiteUrl: optionalUrl.nullable().default(null),
  logoId: idSchema.nullable().default(null),
  row: z.union([z.literal(1), z.literal(2)]).default(1),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
});
export type PartnerInput = z.input<typeof partnerInputSchema>;
export type PartnerInputParsed = z.output<typeof partnerInputSchema>;