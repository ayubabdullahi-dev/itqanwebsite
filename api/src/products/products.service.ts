import type { Product, ProductData, ProductImage, ProductListItem, PublicSubProduct, productListQuerySchema } from "@itqaan/shared";
import type { z } from "zod";

import type { Prisma, PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import type { MediaUsageCheck } from "../media/media.service.js";
import { slugConflict } from "./product-categories.service.js";

export const mediaSelect = { select: { id: true, url: true, width: true, height: true, altText: true, blurDataUrl: true } } as const;

const include = {
  category: { select: { id: true, name: true, slug: true } },
  cover: mediaSelect,
  screenshots: { orderBy: { sortOrder: "asc" }, include: { media: mediaSelect } },
  updatedBy: { select: { name: true } },
} satisfies Prisma.ProductInclude;

/** Published modules included with each published product. */
const publicInclude = {
  ...include,
  subProducts: {
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { cover: mediaSelect, screenshots: { orderBy: { sortOrder: "asc" }, include: { media: mediaSelect } } },
  },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof include }>;
type PublicProductRow = Prisma.ProductGetPayload<{ include: typeof publicInclude }>;
type MediaRow = NonNullable<ProductRow["cover"]>;

export const image = (media: MediaRow, caption = ""): ProductImage => ({
  mediaId: media.id,
  url: media.url,
  width: media.width,
  height: media.height,
  altText: media.altText,
  blurDataUrl: media.blurDataUrl,
  caption,
});

function toPublicModule(m: PublicProductRow["subProducts"][number]): PublicSubProduct {
  return {
    id: m.id,
    name: m.name,
    slug: m.slug,
    icon: m.icon as PublicSubProduct["icon"],
    summary: m.summary,
    description: m.description,
    features: m.features as PublicSubProduct["features"],
    faqs: m.faqs as PublicSubProduct["faqs"],
    cover: m.cover ? image(m.cover) : null,
    screenshots: m.screenshots.map((s) => image(s.media, s.caption)),
    seoTitle: m.seoTitle,
    seoDescription: m.seoDescription,
    sortOrder: m.sortOrder,
    publishedAt: m.publishedAt?.toISOString() ?? null,
    updatedAt: m.updatedAt.toISOString(),
  };
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    modules: [],
    name: row.name,
    slug: row.slug,
    status: row.status,
    isSample: row.isSample,
    category: row.category,
    icon: row.icon as Product["icon"],
    accent: row.accent,
    statusLabel: row.statusLabel,
    taglineLead: row.taglineLead,
    taglineRest: row.taglineRest,
    description: row.description,
    sectors: row.sectors as Product["sectors"],
    screen: row.screen as Product["screen"],
    benefits: row.benefits as Product["benefits"],
    features: row.features as Product["features"],
    steps: row.steps as Product["steps"],
    faqs: row.faqs as Product["faqs"],
    relatedServiceSlug: row.relatedServiceSlug,
    categoryId: row.categoryId,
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

const order: Prisma.ProductOrderByWithRelationInput[] = [{ sortOrder: "asc" }, { name: "asc" }];

/**
 * Products: dashboard CRUD with a draft → published → archived workflow, and
 * the published catalogue for the website.
 */
export class ProductService {
  constructor(
    private readonly db: PrismaClient,
    private readonly logger: Logger
  ) {}

  // ── Website ───────────────────────────────────────────────────────────

  /** Published products, without staff details. */
  async listPublished(): Promise<Product[]> {
    const rows = await this.db.product.findMany({ where: { status: "PUBLISHED" }, include: publicInclude, orderBy: order });
    return rows.map((r) => ({ ...toProduct(r), modules: r.subProducts.map(toPublicModule), updatedBy: null }));
  }

  async getPublished(slug: string): Promise<Product> {
    const row = await this.db.product.findFirst({ where: { slug, status: "PUBLISHED" }, include: publicInclude });
    if (!row) throw HttpError.notFound("Product not found");
    return { ...toProduct(row), modules: row.subProducts.map(toPublicModule), updatedBy: null };
  }

  // ── Dashboard ─────────────────────────────────────────────────────────

  async list(query: z.output<typeof productListQuerySchema>): Promise<ProductListItem[]> {
    const rows = await this.db.product.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.categoryId ? { categoryId: query.categoryId } : {}),
        ...(query.search
          ? { OR: [{ name: { contains: query.search, mode: "insensitive" } }, { slug: { contains: query.search, mode: "insensitive" } }] }
          : {}),
      },
      include: { category: include.category, updatedBy: include.updatedBy },
      orderBy: order,
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      status: r.status,
      isSample: r.isSample,
      icon: r.icon as ProductListItem["icon"],
      accent: r.accent,
      category: r.category,
      sortOrder: r.sortOrder,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      updatedAt: r.updatedAt.toISOString(),
      updatedBy: r.updatedBy,
    }));
  }

  async get(id: string): Promise<Product> {
    const row = await this.db.product.findUnique({ where: { id }, include });
    if (!row) throw HttpError.notFound("This product doesn't exist (it may have been deleted)");
    return toProduct(row);
  }

  async create(input: ProductData, userId: string): Promise<Product> {
    await this.assertReferences(input);
    const { screenshots, ...fields } = input;
    const row = await this.db.product
      .create({
        data: {
          ...fields,
          publishedAt: input.status === "PUBLISHED" ? new Date() : null,
          updatedById: userId,
          screenshots: { create: screenshots.map((s, i) => ({ mediaId: s.mediaId, caption: s.caption, sortOrder: i })) },
        },
        select: { id: true },
      })
      .catch((e) => slugConflict(e, "product"));
    this.logger.info({ userId, productId: row.id, status: input.status }, "Product created");
    return this.get(row.id);
  }

  async update(id: string, input: ProductData, userId: string): Promise<Product> {
    const current = await this.db.product.findUnique({ where: { id }, select: { publishedAt: true, status: true } });
    if (!current) throw HttpError.notFound("This product doesn't exist (it may have been deleted)");
    await this.assertReferences(input);
    const { screenshots, ...fields } = input;
    await this.db
      .$transaction([
        this.db.productImage.deleteMany({ where: { productId: id } }),
        this.db.product.update({
          where: { id },
          data: {
            ...fields,
            // First publication date is kept when a product is edited or re-published.
            publishedAt: input.status === "PUBLISHED" ? (current.publishedAt ?? new Date()) : current.publishedAt,
            updatedById: userId,
            screenshots: { create: screenshots.map((s, i) => ({ mediaId: s.mediaId, caption: s.caption, sortOrder: i })) },
          },
        }),
      ])
      .catch((e) => slugConflict(e, "product"));
    if (current.status !== input.status) this.logger.info({ userId, productId: id, from: current.status, to: input.status }, "Product status changed");
    return this.get(id);
  }

  async delete(id: string, userId: string): Promise<void> {
    const row = await this.db.product.findUnique({ where: { id }, select: { name: true } });
    if (!row) throw HttpError.notFound("This product doesn't exist (it may have been deleted)");
    await this.db.product.delete({ where: { id } });
    this.logger.info({ userId, productId: id, name: row.name }, "Product deleted");
  }

  /** Category and images must exist; images must be content images (not logos). */
  private async assertReferences(input: ProductData) {
    if (input.categoryId && !(await this.db.productCategory.findUnique({ where: { id: input.categoryId }, select: { id: true } }))) {
      throw HttpError.badRequest("Choose an existing category", [{ path: "categoryId", message: "Category not found" }]);
    }
    const ids = [...new Set([...(input.coverMediaId ? [input.coverMediaId] : []), ...input.screenshots.map((s) => s.mediaId)])];
    if (input.screenshots.length !== new Set(input.screenshots.map((s) => s.mediaId)).size) {
      throw HttpError.badRequest("Each screenshot can only be added once", [{ path: "screenshots", message: "Duplicate image" }]);
    }
    if (ids.length === 0) return;
    const found = await this.db.media.findMany({ where: { id: { in: ids }, purpose: "CONTENT" }, select: { id: true } });
    if (found.length !== ids.length) {
      throw HttpError.badRequest("Choose images from the media library", [{ path: "screenshots", message: "Image not found or not a content image" }]);
    }
  }

  /** Lets the media library refuse to delete an image a product uses. */
  readonly usageCheck: MediaUsageCheck = async (mediaId) => {
    const [covers, shots] = await Promise.all([
      this.db.product.findMany({ where: { coverMediaId: mediaId }, select: { name: true } }),
      this.db.productImage.findMany({ where: { mediaId }, select: { product: { select: { name: true } } } }),
    ]);
    return [...covers.map((p) => `Product: ${p.name} (main image)`), ...shots.map((s) => `Product: ${s.product.name} (screenshot)`)];
  };
}
