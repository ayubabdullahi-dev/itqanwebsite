import {
  brandForegrounds,
  defaultBrandSettings,
  type BrandLogoImage,
  type BrandSettings,
  type updateBrandSchema,
} from "@itqaan/shared";
import type { z } from "zod";

import type { PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import type { MediaUsageCheck } from "../media/media.service.js";

const SETTINGS_ID = 1;
const logoSelect = { select: { id: true, url: true, width: true, height: true, altText: true } } as const;

type LogoRow = BrandLogoImage | null;

/**
 * Brand identity: the three brand colours and the logo. One row (id 1); until
 * an administrator saves, the approved defaults apply.
 */
export class BrandService {
  constructor(
    private readonly db: PrismaClient,
    private readonly logger: Logger
  ) {}

  async get(): Promise<BrandSettings> {
    const row = await this.db.brandSettings.findUnique({
      where: { id: SETTINGS_ID },
      include: { logo: logoSelect, logoDark: logoSelect, updatedBy: { select: { name: true } } },
    });
    if (!row) return defaultBrandSettings();
    const colors = { primary: row.primaryColor, secondary: row.secondaryColor, accent: row.accentColor };
    return {
      colors,
      foregrounds: brandForegrounds(colors),
      logo: row.logo as LogoRow,
      logoDark: row.logoDark as LogoRow,
      updatedAt: row.updatedAt.toISOString(),
      updatedBy: row.updatedBy,
    };
  }

  async update(input: z.output<typeof updateBrandSchema>, userId: string): Promise<BrandSettings> {
    await this.assertLogo(input.logoId, "logoId");
    await this.assertLogo(input.logoDarkId, "logoDarkId");
    const data = {
      primaryColor: input.colors.primary,
      secondaryColor: input.colors.secondary,
      accentColor: input.colors.accent,
      logoId: input.logoId,
      logoDarkId: input.logoDarkId,
      updatedById: userId,
    };
    await this.db.brandSettings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, ...data }, update: data });
    this.logger.info({ userId, colors: input.colors, logoId: input.logoId, logoDarkId: input.logoDarkId }, "Brand identity updated");
    return this.get();
  }

  /** Logos must be existing media-library images uploaded as logos. */
  private async assertLogo(id: string | null, field: "logoId" | "logoDarkId") {
    if (!id) return;
    const media = await this.db.media.findUnique({ where: { id }, select: { purpose: true } });
    if (!media || media.purpose !== "LOGO") {
      throw HttpError.badRequest("Choose a logo from the media library", [
        { path: field, message: media ? "This image was not uploaded as a logo" : "Image not found" },
      ]);
    }
  }

  /** Lets the media library refuse to delete a logo that is in use. */
  readonly usageCheck: MediaUsageCheck = async (mediaId) => {
    const row = await this.db.brandSettings.findFirst({
      where: { OR: [{ logoId: mediaId }, { logoDarkId: mediaId }] },
      select: { logoId: true, logoDarkId: true },
    });
    if (!row) return [];
    return [row.logoId === mediaId ? "Brand identity: logo" : "Brand identity: logo for dark backgrounds"];
  };
}
