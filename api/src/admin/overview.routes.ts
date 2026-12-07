import { Router } from "express";

import type { AdminOverviewStats } from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

/** Quick counts for the dashboard overview charts. */
export function adminOverviewRouter({ db, env }: { db: PrismaClient; env: Env }) {
  const router = Router();
  const auth = requireAuth(db, env);

  router.get("/stats", auth, requireRole("ADMIN", "EDITOR"), async (_req, res) => {
    const [productGroups, moduleGroups, media, categories] = await Promise.all([
      db.product.groupBy({ by: ["status"], _count: { _all: true } }),
      db.subProduct.groupBy({ by: ["status"], _count: { _all: true } }),
      db.media.count(),
      db.productCategory.count(),
    ]);

    const countStatus = (rows: { status: string; _count: { _all: number } }[]) => {
      const map = Object.fromEntries(rows.map((r) => [r.status, r._count._all]));
      return {
        total: rows.reduce((n, r) => n + r._count._all, 0),
        published: map.PUBLISHED ?? 0,
        draft: map.DRAFT ?? 0,
        archived: map.ARCHIVED ?? 0,
      };
    };

    const products = countStatus(productGroups);
    const modulesRaw = countStatus(moduleGroups);
    const body: AdminOverviewStats = {
      products: { total: products.total, published: products.published, draft: products.draft, archived: products.archived },
      modules: { total: modulesRaw.total, published: modulesRaw.published, draft: modulesRaw.draft },
      media: { total: media },
      categories: { total: categories },
    };
    res.set("Cache-Control", "no-store").json(body);
  });

  return router;
}