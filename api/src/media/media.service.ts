import type { MediaItem, MediaListResponse, MediaPurposeValue } from "@itqaan/shared";

import type { PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import { createId } from "./id.js";
import { processImage } from "./image.js";
import type { MediaStorage } from "./storage.js";

type MediaRow = Awaited<ReturnType<PrismaClient["media"]["findFirstOrThrow"]>> & {
  uploadedBy: { id: string; name: string } | null;
};

const include = { uploadedBy: { select: { id: true, name: true } } } as const;

export function toMediaItem(row: MediaRow): MediaItem {
  return {
    id: row.id,
    url: row.url,
    originalName: row.originalName,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    width: row.width,
    height: row.height,
    altText: row.altText,
    blurDataUrl: row.blurDataUrl,
    purpose: row.purpose,
    uploadedBy: row.uploadedBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Keeps only a safe, readable file name for display. */
function cleanName(name: string) {
  const cleaned = name.normalize("NFKC").replace(/[^\p{L}\p{N}._ -]+/gu, "").trim().slice(0, 120);
  return cleaned || "image";
}

/**
 * Places that use a media item. Each content module adds its check here as it
 * is built (products, sub-products, blog posts, brand settings), so an image
 * that is in use can't be deleted by accident.
 */
export type MediaUsageCheck = (mediaId: string) => Promise<string[]>;

export class MediaService {
  constructor(
    private readonly db: PrismaClient,
    private readonly storage: MediaStorage,
    private readonly logger: Logger,
    private readonly usageChecks: MediaUsageCheck[] = []
  ) {}

  async upload(
    file: { buffer: Buffer; originalName: string },
    options: { altText: string; purpose: MediaPurposeValue; userId: string }
  ): Promise<MediaItem> {
    const image = await processImage(file.buffer, options.purpose);
    const id = createId();
    const now = new Date();
    const key = `media/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${id}.${image.extension}`;

    await this.storage.put(key, image.data, image.mimeType);
    try {
      const row = await this.db.media.create({
        data: {
          id,
          storageKey: key,
          url: this.storage.publicUrl(key),
          originalName: cleanName(file.originalName),
          mimeType: image.mimeType,
          sizeBytes: image.data.length,
          width: image.width,
          height: image.height,
          altText: options.altText,
          blurDataUrl: image.blurDataUrl,
          purpose: options.purpose,
          uploadedById: options.userId,
        },
        include,
      });
      this.logger.info({ event: "media_uploaded", mediaId: id, userId: options.userId, bytes: image.data.length }, "Media uploaded");
      return toMediaItem(row);
    } catch (error) {
      // Don't leave an orphaned file behind if the database write fails.
      await this.storage.delete(key).catch(() => undefined);
      throw error;
    }
  }

  async list(query: { page: number; pageSize: number; search?: string | undefined; purpose?: MediaPurposeValue | undefined }): Promise<MediaListResponse> {
    const where = {
      ...(query.purpose ? { purpose: query.purpose } : {}),
      ...(query.search
        ? {
            OR: [
              { originalName: { contains: query.search, mode: "insensitive" as const } },
              { altText: { contains: query.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };
    const [total, rows] = await this.db.$transaction([
      this.db.media.count({ where }),
      this.db.media.findMany({
        where,
        include,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
    ]);
    return { items: rows.map(toMediaItem), total, page: query.page, pageSize: query.pageSize };
  }

  async get(id: string): Promise<MediaItem> {
    const row = await this.db.media.findUnique({ where: { id }, include });
    if (!row) throw HttpError.notFound("This image doesn't exist (it may have been deleted)");
    return toMediaItem(row);
  }

  async updateAltText(id: string, altText: string): Promise<MediaItem> {
    await this.get(id);
    return toMediaItem(await this.db.media.update({ where: { id }, data: { altText }, include }));
  }

  async usages(id: string): Promise<string[]> {
    return (await Promise.all(this.usageChecks.map((check) => check(id)))).flat();
  }

  /** Deletes the record and the file. Refuses while the image is used anywhere. */
  async delete(id: string, userId: string): Promise<void> {
    const item = await this.db.media.findUnique({ where: { id } });
    if (!item) throw HttpError.notFound("This image doesn't exist (it may have been deleted)");
    const usedBy = await this.usages(id);
    if (usedBy.length > 0) {
      throw new HttpError(409, "media_in_use", `This image is still used by: ${usedBy.join(", ")}. Replace it there first.`);
    }
    await this.db.media.delete({ where: { id } });
    try {
      await this.storage.delete(item.storageKey);
    } catch (error) {
      // The record is gone; a leftover file is harmless but worth knowing about.
      this.logger.error({ err: error, storageKey: item.storageKey }, "Media file could not be deleted from storage");
    }
    this.logger.info({ event: "media_deleted", mediaId: id, userId }, "Media deleted");
  }
}
