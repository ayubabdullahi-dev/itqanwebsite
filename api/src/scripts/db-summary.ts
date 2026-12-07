import { existsSync } from "node:fs";

import { createPrisma } from "../lib/prisma.js";

if (existsSync(".env")) process.loadEnvFile(".env");

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL missing in api/.env");
  process.exit(1);
}

const db = createPrisma(url);

try {
  const [users, products, blogPosts, media, categories, modules, brand] = await Promise.all([
    db.user.count(),
    db.product.count(),
    db.blogPost.count(),
    db.media.count(),
    db.productCategory.count(),
    db.subProduct.count(),
    db.brandSettings.count(),
  ]);

  console.log("\n── ITQAAN Neon database (row counts) ──\n");
  console.table({
    users,
    products,
    product_categories: categories,
    sub_products: modules,
    blog_posts: blogPosts,
    media,
    brand_settings: brand,
  });

  const list = await db.user.findMany({ select: { email: true, name: true, role: true, createdAt: true } });
  if (list.length) {
    console.log("\nStaff accounts:\n");
    console.table(list.map((u) => ({ ...u, createdAt: u.createdAt.toISOString().slice(0, 10) })));
  }
} finally {
  await db.$disconnect();
}