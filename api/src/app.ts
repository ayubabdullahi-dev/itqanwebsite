import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";

import express, { type Express } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";

import { defaultBrandSettings } from "@itqaan/shared";

import type { Env } from "./config/env.js";
import type { Logger } from "./lib/logger.js";
import { AuthService } from "./auth/auth.service.js";
import { authRouter } from "./auth/auth.routes.js";
import type { PrismaClient } from "./lib/prisma.js";
import { HttpError } from "./lib/http-error.js";
import { adminBlogCategoriesRouter, adminBlogPostsRouter, publicBlogRouter } from "./blog/blog.routes.js";
import { BlogService } from "./blog/blog.service.js";
import { adminBrandRouter, publicBrandRouter } from "./brand/brand.routes.js";
import { BrandService } from "./brand/brand.service.js";
import { mediaRouter } from "./media/media.routes.js";
import { ProductCategoryService } from "./products/product-categories.service.js";
import { adminProductCategoriesRouter, adminProductsRouter, adminSubProductsRouter, publicProductsRouter } from "./products/products.routes.js";
import { ProductService } from "./products/products.service.js";
import { SubProductService } from "./products/sub-products.service.js";
import { MediaService } from "./media/media.service.js";
import { IMMUTABLE_CACHE, LocalStorage, createStorage, type MediaStorage } from "./media/storage.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { originGuard } from "./middleware/origin.js";
import { adminOverviewRouter } from "./admin/overview.routes.js";
import { adminPartnersRouter, publicPartnersRouter } from "./partners/partners.routes.js";
import { PartnerService } from "./partners/partners.service.js";
import { healthRouter } from "./routes/health.js";

/** api/package.json version (same relative path from src/ and dist/). */
const VERSION: string = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;

const REQUEST_ID = /^[A-Za-z0-9._-]{8,128}$/;

export type AppDeps = {
  env: Env;
  logger: Logger;
  /** null until DATABASE_URL is configured. */
  db: PrismaClient | null;
  /** Defaults to the configured storage (Supabase or local disk); tests pass their own. */
  storage?: MediaStorage;
};

/**
 * Builds the Express application. Kept free of `listen()` and process
 * handling so tests can exercise it directly with supertest.
 *
 * Order matters: security headers and origin checks run before anything
 * reads the body; routes come next; the 404 and error handlers are last.
 */
export function createApp({ env, logger, db, storage = createStorage(env) }: AppDeps): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUST_PROXY);

  app.use(
    pinoHttp({
      logger,
      // Reuse a sane incoming request id (from a proxy) or create one, and echo it back.
      genReqId: (req, res) => {
        const incoming = req.headers["x-request-id"];
        const id = typeof incoming === "string" && REQUEST_ID.test(incoming) ? incoming : randomUUID();
        res.setHeader("X-Request-Id", id);
        return id;
      },
      customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info"),
      autoLogging: { ignore: (req) => req.url === "/api/health" },
    })
  );
  app.use(helmet());

  // Development only: serve locally stored media like Supabase would (long-lived,
  // cross-origin readable so the website on another port can show it).
  if (storage instanceof LocalStorage) {
    app.use(
      "/media",
      express.static(storage.mediaDirectory, {
        index: false,
        dotfiles: "deny",
        fallthrough: false,
        setHeaders: (res) => {
          res.setHeader("Cache-Control", IMMUTABLE_CACHE);
          res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
        },
      })
    );
  }

  app.use(originGuard(env.CORS_ORIGINS));
  app.use(express.json({ limit: env.JSON_BODY_LIMIT }));

  app.use("/api", healthRouter({ env, db, version: VERSION }));
  if (db) {
    app.use("/api/auth", authRouter({ service: new AuthService(db, env, logger), db, env }));
    const brand = new BrandService(db, logger);
    app.use("/api/brand", publicBrandRouter({ service: brand }));
    app.use("/api/admin/brand", adminBrandRouter({ service: brand, db, env }));
    const products = new ProductService(db, logger);
    const categories = new ProductCategoryService(db, logger);
    app.use("/api/products", publicProductsRouter({ products }));
    app.use("/api/admin/product-categories", adminProductCategoriesRouter({ categories, db, env }));
    const modules = new SubProductService(db, logger);
    app.use("/api/admin/products", adminProductsRouter({ products, db, env }));
    app.use("/api/admin/sub-products", adminSubProductsRouter({ modules, db, env }));
    const partners = new PartnerService(db, logger);
    app.use("/api/partners", publicPartnersRouter({ partners }));
    app.use("/api/admin/partners", adminPartnersRouter({ partners, db, env }));
    const blog = new BlogService(db, logger);
    app.use("/api/blog", publicBlogRouter({ blog }));
    app.use("/api/admin/blog-categories", adminBlogCategoriesRouter({ blog, db, env }));
    app.use("/api/admin/blog-posts", adminBlogPostsRouter({ blog, db, env }));
    app.use(
      "/api/admin/media",
      mediaRouter({
        service: new MediaService(db, storage, logger, [brand.usageCheck, products.usageCheck, modules.usageCheck, blog.usageCheck, partners.usageCheck]),
        db,
        env,
      })
    );
    app.use("/api/admin/overview", adminOverviewRouter({ db, env }));
  } else {
    // The website still gets the approved default brand without a database.
    app.get("/api/brand", (_req, res) => void res.json(defaultBrandSettings()));
    app.get("/api/products", (_req, res) => void res.json({ items: [] }));
    app.get("/api/blog/posts", (_req, res) => void res.json({ items: [], nextScheduledAt: null }));
    app.get("/api/partners", (_req, res) => void res.json({ items: [] }));
    app.use(["/api/auth", "/api/admin"], () => {
      throw new HttpError(503, "database_not_configured", "This is unavailable: the database is not configured");
    });
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
