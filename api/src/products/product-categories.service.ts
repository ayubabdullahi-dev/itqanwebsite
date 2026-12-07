import type { ProductCategory, productCategoryInputSchema } from "@itqaan/shared";
import type { z } from "zod";

import { Prisma, type PrismaClient } from "../generated/prisma/client.js";
import { HttpError } from "../lib/http-error.js";
import type { Logger } from "../lib/logger.js";

type CategoryInput = z.output<typeof productCategoryInputSchema>;

/** Throws a clear 409 when a slug is already taken. */
export function slugConflict(error: unknown, what: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new HttpError(409, "slug_taken", `Another ${what} already uses this web address (slug). Choose a different one.`, [
      { path: "slug", message: "Already in use" },
    ]);
  }
  throw error;
}

export class ProductCategoryService {
  constructor(
    private readonly db: PrismaClient,
    private readonly logger: Logger
  ) {}

  async list(): Promise<ProductCategory[]> {
    const rows = await this.db.productCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    return rows.map(({ _count, createdAt: _c, updatedAt: _u, ...row }) => ({ ...row, productCount: _count.products }));
  }

  async create(input: CategoryInput, userId: string): Promise<ProductCategory> {
    const row = await this.db.productCategory.create({ data: input }).catch((e) => slugConflict(e, "category"));
    this.logger.info({ userId, categoryId: row.id }, "Product category created");
    return { id: row.id, name: row.name, slug: row.slug, sortOrder: row.sortOrder, productCount: 0 };
  }

  async update(id: string, input: CategoryInput, userId: string): Promise<ProductCategory> {
    await this.ensureExists(id);
    await this.db.productCategory.update({ where: { id }, data: input }).catch((e) => slugConflict(e, "category"));
    this.logger.info({ userId, categoryId: id }, "Product category updated");
    return (await this.list()).find((c) => c.id === id)!;
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.ensureExists(id);
    const products = await this.db.product.count({ where: { categoryId: id } });
    if (products > 0) {
      throw new HttpError(409, "category_in_use", `${products} product${products === 1 ? " is" : "s are"} still in this category. Move them first.`);
    }
    await this.db.productCategory.delete({ where: { id } });
    this.logger.info({ userId, categoryId: id }, "Product category deleted");
  }

  private async ensureExists(id: string) {
    if (!(await this.db.productCategory.findUnique({ where: { id }, select: { id: true } }))) {
      throw HttpError.notFound("This category doesn't exist (it may have been deleted)");
    }
  }
}
