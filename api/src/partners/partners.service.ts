import type { Partner, PartnerInputParsed, PartnerLogo, PublicPartner, partnerInputSchema } from "@itqaan/shared";
import type { z } from "zod";

import type { Media, PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import type { MediaUsageCheck } from "../media/media.service.js";

type PartnerInput = z.output<typeof partnerInputSchema>;

function toLogo(media: Media | null | undefined): PartnerLogo | null {
  if (!media) return null;
  return {
    mediaId: media.id,
    url: media.url,
    width: media.width,
    height: media.height,
    altText: media.altText,
    blurDataUrl: media.blurDataUrl,
  };
}

function toPartner(row: {
  id: string;
  name: string;
  tagline: string;
  websiteUrl: string | null;
  row: number;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
  logo: Media | null;
}): Partner {
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    websiteUrl: row.websiteUrl,
    row: row.row === 2 ? 2 : 1,
    sortOrder: row.sortOrder,
    isPublished: row.isPublished,
    logo: toLogo(row.logo),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const logoSelect = { logo: true } as const;

export class PartnerService {
  constructor(
    private readonly db: PrismaClient,
    private readonly logger: Logger
  ) {}

  readonly usageCheck: MediaUsageCheck = async (mediaId) => {
    const count = await this.db.partner.count({ where: { logoId: mediaId } });
    if (count === 0) return [];
    return count === 1 ? ["Partner logo"] : [`${count} partner logos`];
  };

  async listPublished(): Promise<PublicPartner[]> {
    const rows = await this.db.partner.findMany({
      where: { isPublished: true },
      orderBy: [{ row: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
      include: logoSelect,
    });
    return rows.map((row) => {
      const { isPublished: _p, createdAt: _c, updatedAt: _u, ...item } = toPartner(row);
      return item;
    });
  }

  async listAdmin(): Promise<Partner[]> {
    const rows = await this.db.partner.findMany({
      orderBy: [{ row: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
      include: logoSelect,
    });
    return rows.map(toPartner);
  }

  async create(input: PartnerInput, userId: string): Promise<Partner> {
    await this.ensureLogo(input.logoId);
    const row = await this.db.partner.create({
      data: {
        name: input.name,
        tagline: input.tagline,
        websiteUrl: input.websiteUrl,
        logoId: input.logoId,
        row: input.row,
        sortOrder: input.sortOrder,
        isPublished: input.isPublished,
      },
      include: logoSelect,
    });
    this.logger.info({ userId, partnerId: row.id }, "Partner created");
    return toPartner(row);
  }

  async update(id: string, input: PartnerInput, userId: string): Promise<Partner> {
    await this.ensureExists(id);
    await this.ensureLogo(input.logoId);
    const row = await this.db.partner.update({
      where: { id },
      data: {
        name: input.name,
        tagline: input.tagline,
        websiteUrl: input.websiteUrl,
        logoId: input.logoId,
        row: input.row,
        sortOrder: input.sortOrder,
        isPublished: input.isPublished,
      },
      include: logoSelect,
    });
    this.logger.info({ userId, partnerId: id }, "Partner updated");
    return toPartner(row);
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.ensureExists(id);
    await this.db.partner.delete({ where: { id } });
    this.logger.info({ userId, partnerId: id }, "Partner deleted");
  }

  private async ensureExists(id: string) {
    if (!(await this.db.partner.findUnique({ where: { id }, select: { id: true } }))) {
      throw HttpError.notFound("This partner doesn't exist (it may have been deleted)");
    }
  }

  private async ensureLogo(logoId: string | null) {
    if (!logoId) return;
    if (!(await this.db.media.findUnique({ where: { id: logoId }, select: { id: true } }))) {
      throw new HttpError(400, "invalid_logo", "That logo wasn't found. Pick another from the media library or upload a new one.", [
        { path: "logoId", message: "Not found" },
      ]);
    }
  }
}