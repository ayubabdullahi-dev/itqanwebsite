import {
  readingMinutes,
  type ArticleBlock,
  type BlogCategory,
  type BlogPost,
  type BlogPostData,
  type BlogPostListResponse,
  type BlogPostSummary,
  type ProductImage,
  type blogCategoryInputSchema,
  type blogPostListQuerySchema,
} from "@itqaan/shared";
import type { z } from "zod";

import { Prisma, type PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";
import type { MediaUsageCheck } from "../media/media.service.js";
import { slugConflict } from "../products/product-categories.service.js";
import { image, mediaSelect } from "../products/products.service.js";

const include = {
  category: { select: { id: true, name: true, slug: true, color: true } },
  cover: mediaSelect,
  updatedBy: { select: { name: true } },
} satisfies Prisma.BlogPostInclude;
type Row = Prisma.BlogPostGetPayload<{ include: typeof include }>;

const newestFirst: Prisma.BlogPostOrderByWithRelationInput[] = [{ publishedAt: { sort: "desc", nulls: "first" } }, { updatedAt: "desc" }];

function summary(row: Row, now = new Date()): BlogPostSummary {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    categoryId: row.categoryId,
    category: row.category,
    authorName: row.authorName,
    authorRole: row.authorRole,
    cover: row.cover ? image(row.cover) : null,
    featured: row.featured,
    status: row.status,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    scheduled: row.status === "PUBLISHED" && Boolean(row.publishedAt && row.publishedAt > now),
    readingMinutes: readingMinutes(row.body as ArticleBlock[]),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    updatedBy: row.updatedBy,
  };
}

/** Media ids used in a post's image blocks. */
const bodyImageIds = (body: readonly ArticleBlock[]) => body.flatMap((b) => (b.type === "image" ? [b.mediaId] : []));

/** Blog categories and posts: dashboard CRUD with publishing and scheduling, and the published blog. */
export class BlogService {
  constructor(
    private readonly db: PrismaClient,
    private readonly logger: Logger
  ) {}

  // ── Categories ────────────────────────────────────────────────────────

  async listCategories(): Promise<BlogCategory[]> {
    const rows = await this.db.blogCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { posts: true } } },
    });
    return rows.map((r) => ({ id: r.id, name: r.name, slug: r.slug, color: r.color, sortOrder: r.sortOrder, postCount: r._count.posts }));
  }

  async saveCategory(id: string | null, input: z.output<typeof blogCategoryInputSchema>, userId: string): Promise<BlogCategory> {
    if (id && !(await this.db.blogCategory.findUnique({ where: { id }, select: { id: true } }))) {
      throw HttpError.notFound("This category doesn't exist (it may have been deleted)");
    }
    const row = await (id ? this.db.blogCategory.update({ where: { id }, data: input }) : this.db.blogCategory.create({ data: input })).catch((e) =>
      slugConflict(e, "category")
    );
    this.logger.info({ userId, blogCategoryId: row.id }, id ? "Blog category updated" : "Blog category created");
    return (await this.listCategories()).find((c) => c.id === row.id)!;
  }

  async deleteCategory(id: string, userId: string): Promise<void> {
    if (!(await this.db.blogCategory.findUnique({ where: { id }, select: { id: true } }))) {
      throw HttpError.notFound("This category doesn't exist (it may have been deleted)");
    }
    const posts = await this.db.blogPost.count({ where: { categoryId: id } });
    if (posts > 0) throw new HttpError(409, "category_in_use", `${posts} post${posts === 1 ? " is" : "s are"} still in this category. Move them first.`);
    await this.db.blogCategory.delete({ where: { id } });
    this.logger.info({ userId, blogCategoryId: id }, "Blog category deleted");
  }

  // ── Website ───────────────────────────────────────────────────────────

  /** Live posts (published, date reached), newest first, plus when the next scheduled one goes live. */
  async listPublished(): Promise<BlogPostListResponse> {
    const now = new Date();
    const [rows, next] = await Promise.all([
      this.db.blogPost.findMany({ where: { status: "PUBLISHED", publishedAt: { lte: now } }, include, orderBy: newestFirst }),
      this.db.blogPost.findFirst({ where: { status: "PUBLISHED", publishedAt: { gt: now } }, orderBy: { publishedAt: "asc" }, select: { publishedAt: true } }),
    ]);
    return { items: rows.map((r) => ({ ...summary(r, now), updatedBy: null })), nextScheduledAt: next?.publishedAt?.toISOString() ?? null };
  }

  async getPublished(slug: string): Promise<BlogPost> {
    const row = await this.db.blogPost.findFirst({ where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } }, include });
    if (!row) throw HttpError.notFound("Post not found");
    return { ...(await this.withBody(row)), updatedBy: null };
  }

  // ── Dashboard ─────────────────────────────────────────────────────────

  async list(query: z.output<typeof blogPostListQuerySchema>): Promise<BlogPostSummary[]> {
    const now = new Date();
    const status: Prisma.BlogPostWhereInput =
      query.status === "SCHEDULED"
        ? { status: "PUBLISHED", publishedAt: { gt: now } }
        : query.status === "PUBLISHED"
          ? { status: "PUBLISHED", publishedAt: { lte: now } }
          : query.status
            ? { status: query.status }
            : {};
    const rows = await this.db.blogPost.findMany({
      where: {
        ...status,
        ...(query.categoryId ? { categoryId: query.categoryId } : {}),
        ...(query.search ? { OR: [{ title: { contains: query.search, mode: "insensitive" } }, { slug: { contains: query.search, mode: "insensitive" } }] } : {}),
      },
      include,
      orderBy: newestFirst,
    });
    return rows.map((r) => summary(r, now));
  }

  async get(id: string): Promise<BlogPost> {
    const row = await this.db.blogPost.findUnique({ where: { id }, include });
    if (!row) throw HttpError.notFound("This post doesn't exist (it may have been deleted)");
    return this.withBody(row);
  }

  async create(input: BlogPostData, userId: string): Promise<BlogPost> {
    await this.assertReferences(input);
    const data = this.toData(input, null, userId);
    const row = await this.db
      .$transaction(async (tx) => {
        if (input.featured) await tx.blogPost.updateMany({ where: { featured: true }, data: { featured: false } });
        return tx.blogPost.create({ data, select: { id: true } });
      })
      .catch((e) => slugConflict(e, "post"));
    this.logger.info({ userId, blogPostId: row.id, status: input.status }, "Blog post created");
    return this.get(row.id);
  }

  async update(id: string, input: BlogPostData, userId: string): Promise<BlogPost> {
    const current = await this.db.blogPost.findUnique({ where: { id }, select: { status: true, publishedAt: true } });
    if (!current) throw HttpError.notFound("This post doesn't exist (it may have been deleted)");
    await this.assertReferences(input);
    const data = this.toData(input, current.publishedAt, userId);
    await this.db
      .$transaction(async (tx) => {
        if (input.featured) await tx.blogPost.updateMany({ where: { featured: true, id: { not: id } }, data: { featured: false } });
        await tx.blogPost.update({ where: { id }, data });
      })
      .catch((e) => slugConflict(e, "post"));
    if (current.status !== input.status) this.logger.info({ userId, blogPostId: id, from: current.status, to: input.status }, "Blog post status changed");
    return this.get(id);
  }

  async delete(id: string, userId: string): Promise<void> {
    const row = await this.db.blogPost.findUnique({ where: { id }, select: { title: true } });
    if (!row) throw HttpError.notFound("This post doesn't exist (it may have been deleted)");
    await this.db.blogPost.delete({ where: { id } });
    this.logger.info({ userId, blogPostId: id, title: row.title }, "Blog post deleted");
  }

  /**
   * Publication date: the chosen date, or now when publishing without one.
   * An existing date is kept when a post is unpublished or archived.
   */
  private toData(input: BlogPostData, currentPublishedAt: Date | null, userId: string) {
    const chosen = input.publishedAt ? new Date(input.publishedAt) : null;
    const publishedAt = input.status === "PUBLISHED" ? (chosen ?? currentPublishedAt ?? new Date()) : (chosen ?? currentPublishedAt);
    return {
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt,
      categoryId: input.categoryId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      coverMediaId: input.coverMediaId,
      featured: input.featured,
      status: input.status,
      publishedAt,
      body: input.body as Prisma.InputJsonValue,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      updatedById: userId,
    };
  }

  private async withBody(row: Row): Promise<BlogPost> {
    const body = row.body as ArticleBlock[];
    const ids = [...new Set(bodyImageIds(body))];
    const media = ids.length ? await this.db.media.findMany({ where: { id: { in: ids } }, ...mediaSelect }) : [];
    const images: Record<string, ProductImage> = Object.fromEntries(media.map((m) => [m.id, image(m)]));
    return { ...summary(row), body, images, seoTitle: row.seoTitle, seoDescription: row.seoDescription };
  }

  private async assertReferences(input: BlogPostData) {
    if (input.categoryId && !(await this.db.blogCategory.findUnique({ where: { id: input.categoryId }, select: { id: true } }))) {
      throw HttpError.badRequest("Choose an existing category", [{ path: "categoryId", message: "Category not found" }]);
    }
    const ids = [...new Set([...(input.coverMediaId ? [input.coverMediaId] : []), ...bodyImageIds(input.body)])];
    if (ids.length === 0) return;
    const found = await this.db.media.count({ where: { id: { in: ids }, purpose: "CONTENT" } });
    if (found !== ids.length) throw HttpError.badRequest("Choose images from the media library", [{ path: "body", message: "Image not found or not a content image" }]);
  }

  /** Lets the media library refuse to delete an image a post uses (cover or inside the article). */
  readonly usageCheck: MediaUsageCheck = async (mediaId) => {
    const [covers, inBody] = await Promise.all([
      this.db.blogPost.findMany({ where: { coverMediaId: mediaId }, select: { title: true } }),
      this.db.$queryRaw<{ title: string }[]>`SELECT title FROM blog_posts WHERE body @> ${JSON.stringify([{ type: "image", mediaId }])}::jsonb`,
    ]);
    return [...covers.map((p) => `Blog post: ${p.title} (cover)`), ...inBody.map((p) => `Blog post: ${p.title} (in the article)`)];
  };
}

