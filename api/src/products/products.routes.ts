import { Router } from "express";
import { z } from "zod";

import {
  productCategoryInputSchema,
  productInputSchema,
  productListQuerySchema,
  slugSchema,
  subProductInputSchema,
  subProductListQuerySchema,
} from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { currentUser, requireAuth, requireRole } from "../middleware/auth.js";
import { validate, validated } from "../middleware/validate.js";
import type { ProductCategoryService } from "./product-categories.service.js";
import type { ProductService } from "./products.service.js";
import type { SubProductService } from "./sub-products.service.js";

const idParams = z.object({ id: z.string().regex(/^[a-z0-9]{10,40}$/, "Invalid id") });
const PUBLIC_CACHE = "public, max-age=60";

/** GET /api/products and /api/products/:slug: the published catalogue. */
export function publicProductsRouter({ products }: { products: ProductService }) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE).json({ items: await products.listPublished() });
  });
  const slugParams = { params: z.object({ slug: slugSchema }) };
  router.get("/:slug", validate(slugParams), async (_req, res) => {
    res.set("Cache-Control", PUBLIC_CACHE).json({ item: await products.getPublished(validated(res, slugParams).params.slug) });
  });
  return router;
}

type Deps = { db: PrismaClient; env: Env };

/** /api/admin/product-categories: editors and admins; only admins delete. */
export function adminProductCategoriesRouter({ categories, db, env }: Deps & { categories: ProductCategoryService }) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN", "EDITOR"));

  router.get("/", async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ items: await categories.list() });
  });

  const createSchemas = { body: productCategoryInputSchema };
  router.post("/", validate(createSchemas), async (_req, res) => {
    res.status(201).json({ item: await categories.create(validated(res, createSchemas).body, currentUser(res).id) });
  });

  const updateSchemas = { params: idParams, body: productCategoryInputSchema };
  router.put("/:id", validate(updateSchemas), async (_req, res) => {
    const { params, body } = validated(res, updateSchemas);
    res.json({ item: await categories.update(params.id, body, currentUser(res).id) });
  });

  const idSchemas = { params: idParams };
  router.delete("/:id", requireRole("ADMIN"), validate(idSchemas), async (_req, res) => {
    await categories.delete(validated(res, idSchemas).params.id, currentUser(res).id);
    res.status(204).end();
  });

  return router;
}

/** /api/admin/products: editors and admins create, edit and publish; only admins delete. */
export function adminProductsRouter({ products, db, env }: Deps & { products: ProductService }) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN", "EDITOR"));

  const listSchemas = { query: productListQuerySchema };
  router.get("/", validate(listSchemas), async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ items: await products.list(validated(res, listSchemas).query) });
  });

  const idSchemas = { params: idParams };
  router.get("/:id", validate(idSchemas), async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ item: await products.get(validated(res, idSchemas).params.id) });
  });

  const createSchemas = { body: productInputSchema };
  router.post("/", validate(createSchemas), async (_req, res) => {
    res.status(201).json({ item: await products.create(validated(res, createSchemas).body, currentUser(res).id) });
  });

  const updateSchemas = { params: idParams, body: productInputSchema };
  router.put("/:id", validate(updateSchemas), async (_req, res) => {
    const { params, body } = validated(res, updateSchemas);
    res.json({ item: await products.update(params.id, body, currentUser(res).id) });
  });

  router.delete("/:id", requireRole("ADMIN"), validate(idSchemas), async (_req, res) => {
    await products.delete(validated(res, idSchemas).params.id, currentUser(res).id);
    res.status(204).end();
  });

  return router;
}

/** /api/admin/sub-products: product modules; editors and admins; only admins delete. */
export function adminSubProductsRouter({ modules, db, env }: Deps & { modules: SubProductService }) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN", "EDITOR"));

  const listSchemas = { query: subProductListQuerySchema };
  router.get("/", validate(listSchemas), async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ items: await modules.list(validated(res, listSchemas).query) });
  });

  const idSchemas = { params: idParams };
  router.get("/:id", validate(idSchemas), async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ item: await modules.get(validated(res, idSchemas).params.id) });
  });

  const createSchemas = { body: subProductInputSchema };
  router.post("/", validate(createSchemas), async (_req, res) => {
    res.status(201).json({ item: await modules.create(validated(res, createSchemas).body, currentUser(res).id) });
  });

  const updateSchemas = { params: idParams, body: subProductInputSchema };
  router.put("/:id", validate(updateSchemas), async (_req, res) => {
    const { params, body } = validated(res, updateSchemas);
    res.json({ item: await modules.update(params.id, body, currentUser(res).id) });
  });

  router.delete("/:id", requireRole("ADMIN"), validate(idSchemas), async (_req, res) => {
    await modules.delete(validated(res, idSchemas).params.id, currentUser(res).id);
    res.status(204).end();
  });

  return router;
}
