import sharp from "sharp";

import { MEDIA_MAX_DIMENSION, MEDIA_RULES, type MediaPurposeValue } from "@itqaan/shared";

import { HttpError } from "../lib/http-error.js";

export type ProcessedImage = {
  data: Buffer;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
  width: number;
  height: number;
  blurDataUrl: string;
};

/** Refuse "decompression bombs": tiny files that expand to huge images. */
const MAX_INPUT_PIXELS = 60_000_000;

/**
 * Validates and re-encodes an uploaded image.
 *
 * - The format is read from the image data itself; names and browser-reported
 *   types are ignored. SVG and anything not on the purpose's list is refused.
 * - Re-encoding drops all metadata (camera details, GPS location) and anything
 *   hidden in the file, applies the photo's rotation, and scales very large
 *   images down to MEDIA_MAX_DIMENSION on the longest side.
 * - AVIF is stored as WebP, which every browser and Next.js can serve quickly.
 */
export async function processImage(input: Buffer, purpose: MediaPurposeValue): Promise<ProcessedImage> {
  const rules = MEDIA_RULES[purpose];
  if (input.length > rules.maxBytes) {
    throw new HttpError(413, "file_too_large", `The file is too large. Allowed: ${rules.label}.`);
  }

  let format: string | undefined;
  try {
    ({ format } = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS }).metadata());
  } catch {
    throw new HttpError(415, "unsupported_file", `This file isn't a readable image. Allowed: ${rules.label}.`);
  }
  // sharp reports AVIF files as "heif".
  const kind = format === "heif" ? "avif" : format;
  if (!kind || !(rules.formats as readonly string[]).includes(kind)) {
    throw new HttpError(415, "unsupported_file", `${(kind ?? "This").toUpperCase()} files aren't accepted here. Allowed: ${rules.label}.`);
  }

  try {
    const base = sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: "error" })
      .rotate()
      .resize({ width: MEDIA_MAX_DIMENSION, height: MEDIA_MAX_DIMENSION, fit: "inside", withoutEnlargement: true });

    const encoded =
      kind === "jpeg"
        ? { pipeline: base.jpeg({ quality: 82, mozjpeg: true }), mimeType: "image/jpeg" as const, extension: "jpg" as const }
        : kind === "png"
          ? { pipeline: base.png({ compressionLevel: 9, adaptiveFiltering: true }), mimeType: "image/png" as const, extension: "png" as const }
          : { pipeline: base.webp({ quality: 82 }), mimeType: "image/webp" as const, extension: "webp" as const };

    const { data, info } = await encoded.pipeline.toBuffer({ resolveWithObject: true });
    const blur = await sharp(data).resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();

    return {
      data,
      mimeType: encoded.mimeType,
      extension: encoded.extension,
      width: info.width,
      height: info.height,
      blurDataUrl: `data:image/webp;base64,${blur.toString("base64")}`,
    };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(415, "unsupported_file", "This image is damaged or can't be processed.");
  }
}
