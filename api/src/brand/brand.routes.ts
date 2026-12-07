import { Router } from "express";

import { updateBrandSchema } from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { currentUser, requireAuth, requireRole } from "../middleware/auth.js";
import { validate, validated } from "../middleware/validate.js";
import type { BrandService } from "./brand.service.js";

/**
 * GET /api/brand: public brand identity for the website. The website caches
 * it and refreshes the moment an administrator saves, so a short browser/CDN
 * lifetime is enough here.
 */
export function publicBrandRouter({ service }: { service: BrandService }) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.set("Cache-Control", "public, max-age=60").json(await service.get());
  });
  return router;
}

/** /api/admin/brand: Brand Identity Settings, administrators only. */
export function adminBrandRouter({ service, db, env }: { service: BrandService; db: PrismaClient; env: Env }) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN"));

  router.get("/", async (_req, res) => {
    res.set("Cache-Control", "no-store").json(await service.get());
  });

  const putSchemas = { body: updateBrandSchema };
  router.put("/", validate(putSchemas), async (_req, res) => {
    res.json(await service.update(validated(res, putSchemas).body, currentUser(res).id));
  });

  return router;
}
