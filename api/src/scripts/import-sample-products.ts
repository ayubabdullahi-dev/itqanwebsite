/**
 * Imports the three sample products (and their categories) into an empty
 * catalogue, so the website shows exactly what it showed before products
 * moved to the database. Does nothing if any product already exists.
 *
 *   npm run products:import-samples -w @itqaan/api
 */
import { existsSync } from "node:fs";

import { productInputSchema } from "@itqaan/shared";

import { createPrisma } from "../lib/prisma.js";
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from "./sample-products.js";

if (existsSync(".env")) process.loadEnvFile(".env");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set (api/.env)");
  process.exit(1);
}

const db = createPrisma(url, { poolMax: 1 });
try {
  const existing = await db.product.count();
  if (existing > 0) {
    console.log(`Skipped: the catalogue already has ${existing} product(s).`);
  } else {
    await db.$transaction(async (tx) => {
      const categoryIds = new Map<string, string>();
      for (const { key, ...category } of SAMPLE_CATEGORIES) {
        const row = await tx.productCategory.upsert({ where: { slug: category.slug }, create: category, update: {} });
        categoryIds.set(key, row.id);
      }
      for (const { category, ...sample } of SAMPLE_PRODUCTS) {
        // Same validation as the dashboard, so imported data is always valid.
        const { screenshots: _s, ...data } = productInputSchema.parse({ ...sample, categoryId: categoryIds.get(category) });
        await tx.product.create({ data: { ...data, publishedAt: new Date() } });
      }
    });
    console.log(`Imported ${SAMPLE_PRODUCTS.length} sample products in ${SAMPLE_CATEGORIES.length} categories.`);
  }
} finally {
  await db.$disconnect();
}
