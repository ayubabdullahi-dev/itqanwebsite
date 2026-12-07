import type { SubProduct, SubProductData, SubProductListItem, subProductListQuerySchema } from "@itqaan/shared";
import type { z } from "zod";

import { Prisma, type PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import type { MediaUsageCheck } from "../media/media.service.js";
import { image, mediaSelect } from "./products.service.js";

const include = {
  product: { select: { id: true, name: true, slug: true } },
  cover: mediaSelect,
  screenshots: { orderBy: { sortOrder: "asc" }, include: { media: mediaSelect } },
  updatedBy: { select: { name: true } },
} satisfies Prisma.SubProductInclude;

type Row = Prisma.SubProductGetPayload<{ include: typeof include }>;

function toSubProduct(row: Row): SubProduct {
  return {
    id: row.id,
    productId: row.productId,
    product: row.product,
    name: row.name,
    slug: row.slug,
    status: row.status,
    icon: row.icon as SubProduct["icon"],
    summary: row.summary,
    description: row.description,
    features: row.features as SubProduct["features"],
    faqs: row.faqs as SubProduct["faqs"],
    cover: row.cover ? image(row.cover) : null,
    screenshots: row.screenshots.map((s) => image(s.media, s.caption)),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    sortOrder: row.sortOrder,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    updatedBy: row.updatedBy,
  };
}

/** A module's web address only has to be unique within its product. */
function slugConflict(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new HttpError(409, "slug_taken", "Another module of this product already uses this web address (slug). Choose a different one.", [
      { path: "slug", message: "Already in use in this product" },
    ]);
  }
  throw error;
}

const order: Prisma.SubProductOrderByWithRelationInput[] = [{ sortOrder: "asc" }, { name: "asc" }];

/** Product modules (sub-products, decision D4): dashboard CRUD with the publish workflow. */
export class SubProductService {
  constructor(
    private readonly db: PrismaClient,
    private readonly logger: Logger
  ) {}

  async list(query: z.output<typeof subProductListQuerySchema>): Promise<SubProductListItem[]> {
    const rows = await this.db.subProduct.findMany({
      where: {
        ...(query.productId ? { productId: query.productId } : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(query.search ? { OR: [{ name: { contains: query.search, mode: "insensitive" } }, { slug: { contains: query.search, mode: "insensitive" } }] } : {}),
      },
      include: { product: include.product, updatedBy: include.updatedBy },
      orderBy: [{ product: { sortOrder: "asc" } }, { product: { name: "asc" } }, ...order],
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      status: r.status,
      icon: r.icon as SubProductListItem["icon"],
      summary: r.summary,
      product: r.product,
      sortOrder: r.sortOrder,
      updatedAt: r.updatedAt.toISOString(),
      updatedBy: r.updatedBy,
    }));
  }

  async get(id: string): Promise<SubProduct> {
    const row = await this.db.subProduct.findUnique({ where: { id }, include });
    if (!row) throw HttpError.notFound("This module doesn't exist (it may have been deleted)");
    return toSubProduct(row);
  }

  async create(input: SubProductData, userId: string): Promise<SubProduct> {
    await this.assertReferences(input);
    const { screenshots, ...fields } = input;
    const row = await this.db.subProduct
      .create({
        data: {
          ...fields,
          publishedAt: input.status === "PUBLISHED" ? new Date() : null,
          updatedById: userId,
          screenshots: { create: screenshots.map((s, i) => ({ mediaId: s.mediaId, caption: s.caption, sortOrder: i })) },
        },
        select: { id: true },
      })
      .catch(slugConflict);
    this.logger.info({ userId, subProductId: row.id, productId: input.productId, status: input.status }, "Module created");
    return this.get(row.id);
  }

  async update(id: string, input: SubProductData, userId: string): Promise<SubProduct> {
    const current = await this.db.subProduct.findUnique({ where: { id }, select: { publishedAt: true, status: true } });
    if (!current) throw HttpError.notFound("This module doesn't exist (it may have been deleted)");
    await this.assertReferences(input);
    const { screenshots, ...fields } = input;
    await this.db
      .$transaction([
        this.db.subProductImage.deleteMany({ where: { subProductId: id } }),
        this.db.subProduct.update({
          where: { id },
          data: {
            ...fields,
            publishedAt: input.status === "PUBLISHED" ? (current.publishedAt ?? new Date()) : current.publishedAt,
            updatedById: userId,
            screenshots: { create: screenshots.map((s, i) => ({ mediaId: s.mediaId, caption: s.caption, sortOrder: i })) },
          },
        }),
      ])
      .catch(slugConflict);
    if (current.status !== input.status) this.logger.info({ userId, subProductId: id, from: current.status, to: input.status }, "Module status changed");
    return this.get(id);
  }

  async delete(id: string, userId: string): Promise<void> {
    const row = await this.db.subProduct.findUnique({ where: { id }, select: { name: true } });
    if (!row) throw HttpError.notFound("This module doesn't exist (it may have been deleted)");
    await this.db.subProduct.delete({ where: { id } });
    this.logger.info({ userId, subProductId: id, name: row.name }, "Module deleted");
  }

  private async assertReferences(input: SubProductData) {
    if (!(await this.db.product.findUnique({ where: { id: input.productId }, select: { id: true } }))) {
      throw HttpError.badRequest("Choose an existing product", [{ path: "productId", message: "Product not found" }]);
    }
    if (input.screenshots.length !== new Set(input.screenshots.map((s) => s.mediaId)).size) {
      throw HttpError.badRequest("Each screenshot can only be added once", [{ path: "screenshots", message: "Duplicate image" }]);
    }
    const ids = [...new Set([...(input.coverMediaId ? [input.coverMediaId] : []), ...input.screenshots.map((s) => s.mediaId)])];
    if (ids.length === 0) return;
    const found = await this.db.media.count({ where: { id: { in: ids }, purpose: "CONTENT" } });
    if (found !== ids.length) {
      throw HttpError.badRequest("Choose images from the media library", [{ path: "screenshots", message: "Image not found or not a content image" }]);
    }
  }

  /** Lets the media library refuse to delete an image a module uses. */
  readonly usageCheck: MediaUsageCheck = async (mediaId) => {
    const [covers, shots] = await Promise.all([
      this.db.subProduct.findMany({ where: { coverMediaId: mediaId }, select: { name: true, product: { select: { name: true } } } }),
      this.db.subProductImage.findMany({ where: { mediaId }, select: { subProduct: { select: { name: true, product: { select: { name: true } } } } } }),
    ]);
    return [
      ...covers.map((m) => `Module: ${m.product.name} › ${m.name} (main image)`),
      ...shots.map((s) => `Module: ${s.subProduct.product.name} › ${s.subProduct.name} (screenshot)`),
    ];
  };
}
