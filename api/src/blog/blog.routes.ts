import { Router } from "express";
import { z } from "zod";

import { blogCategoryInputSchema, blogPostInputSchema, blogPostListQuerySchema, slugSchema } from "@itqaan/shared";

import type { Env } from "../config/env.js";
import type { PrismaClient } from "../generated/prisma/client.js";
import { currentUser, requireAuth, requireRole } from "../middleware/auth.js";
import { validate, validated } from "../middleware/validate.js";
import type { BlogService } from "./blog.service.js";

const idParams = z.object({ id: z.string().regex(/^[a-z0-9]{10,40}$/, "Invalid id") });

/** GET /api/blog/posts and /api/blog/posts/:slug: live posts only. */
export function publicBlogRouter({ blog }: { blog: BlogService }) {
  const router = Router();
  router.get("/posts", async (_req, res) => {
    res.set("Cache-Control", "public, max-age=60").json(await blog.listPublished());
  });
  const slugParams = { params: z.object({ slug: slugSchema }) };
  router.get("/posts/:slug", validate(slugParams), async (_req, res) => {
    res.set("Cache-Control", "public, max-age=60").json({ item: await blog.getPublished(validated(res, slugParams).params.slug) });
  });
  return router;
}

type Deps = { blog: BlogService; db: PrismaClient; env: Env };

/** /api/admin/blog-categories: editors and admins; only admins delete. */
export function adminBlogCategoriesRouter({ blog, db, env }: Deps) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN", "EDITOR"));
  router.get("/", async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ items: await blog.listCategories() });
  });
  const createSchemas = { body: blogCategoryInputSchema };
  router.post("/", validate(createSchemas), async (_req, res) => {
    res.status(201).json({ item: await blog.saveCategory(null, validated(res, createSchemas).body, currentUser(res).id) });
  });
  const updateSchemas = { params: idParams, body: blogCategoryInputSchema };
  router.put("/:id", validate(updateSchemas), async (_req, res) => {
    const { params, body } = validated(res, updateSchemas);
    res.json({ item: await blog.saveCategory(params.id, body, currentUser(res).id) });
  });
  const idSchemas = { params: idParams };
  router.delete("/:id", requireRole("ADMIN"), validate(idSchemas), async (_req, res) => {
    await blog.deleteCategory(validated(res, idSchemas).params.id, currentUser(res).id);
    res.status(204).end();
  });
  return router;
}

/** /api/admin/blog-posts: editors and admins write, publish and schedule; only admins delete. */
export function adminBlogPostsRouter({ blog, db, env }: Deps) {
  const router = Router();
  router.use(requireAuth(db, env), requireRole("ADMIN", "EDITOR"));
  const listSchemas = { query: blogPostListQuerySchema };
  router.get("/", validate(listSchemas), async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ items: await blog.list(validated(res, listSchemas).query) });
  });
  const idSchemas = { params: idParams };
  router.get("/:id", validate(idSchemas), async (_req, res) => {
    res.set("Cache-Control", "no-store").json({ item: await blog.get(validated(res, idSchemas).params.id) });
  });
  const createSchemas = { body: blogPostInputSchema };
  router.post("/", validate(createSchemas), async (_req, res) => {
    res.status(201).json({ item: await blog.create(validated(res, createSchemas).body, currentUser(res).id) });
  });
  const updateSchemas = { params: idParams, body: blogPostInputSchema };
  router.put("/:id", validate(updateSchemas), async (_req, res) => {
    const { params, body } = validated(res, updateSchemas);
    res.json({ item: await blog.update(params.id, body, currentUser(res).id) });
  });
  router.delete("/:id", requireRole("ADMIN"), validate(idSchemas), async (_req, res) => {
    await blog.delete(validated(res, idSchemas).params.id, currentUser(res).id);
    res.status(204).end();
  });
  return router;
}
