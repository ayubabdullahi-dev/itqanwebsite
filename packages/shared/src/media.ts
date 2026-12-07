import { z } from "zod";

export const MEDIA_PURPOSES = ["CONTENT", "LOGO"] as const;
export type MediaPurposeValue = (typeof MEDIA_PURPOSES)[number];

/**
 * Upload rules. Every file is decoded and re-encoded on the server, so the
 * real format is checked from the image data, never from the name or the
 * browser-reported type. SVG is refused (it can contain scripts; decision D11).
 */
/** Longest side after processing for content images; larger images are scaled down. */
export const MEDIA_MAX_DIMENSION = 2560;

export const MEDIA_RULES = {
  CONTENT: {
    formats: ["jpeg", "png", "webp", "avif"],
    maxBytes: 10 * 1024 * 1024,
    maxDimension: MEDIA_MAX_DIMENSION,
    label: "JPEG, PNG, WebP or AVIF, up to 10 MB",
  },
  // Logos are shown small (header, footer), so they are kept to 1200 px.
  LOGO: { formats: ["png", "webp"], maxBytes: 1024 * 1024, maxDimension: 1200, label: "PNG or WebP, up to 1 MB" },
} as const satisfies Record<MediaPurposeValue, { formats: readonly string[]; maxBytes: number; maxDimension: number; label: string }>;

export const altTextSchema = z.string().trim().max(300, "Keep alt text under 300 characters");

/** Multipart fields sent with POST /api/admin/media (the file itself is the "file" field). */
export const uploadMediaFieldsSchema = z.object({
  altText: altTextSchema.default(""),
  purpose: z.enum(MEDIA_PURPOSES).default("CONTENT"),
});

/** PATCH /api/admin/media/:id */
export const updateMediaSchema = z.object({ altText: altTextSchema });

/** GET /api/admin/media */
export const mediaListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
  search: z.string().trim().max(100).optional(),
  purpose: z.enum(MEDIA_PURPOSES).optional(),
});

export type MediaItem = {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  altText: string;
  blurDataUrl: string;
  purpose: MediaPurposeValue;
  uploadedBy: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
};

export type MediaListResponse = {
  items: MediaItem[];
  total: number;
  page: number;
  pageSize: number;
};
