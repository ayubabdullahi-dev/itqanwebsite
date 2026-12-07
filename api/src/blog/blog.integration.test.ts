import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { AuthSession, BlogCategory, BlogPost, BlogPostInput, BlogPostListResponse, BlogPostSummary, MediaItem } from "@itqaan/shared";

import { createApp } from "../app.js";
import { hashPassword } from "../auth/password.js";
import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { LocalStorage } from "../media/storage.js";

if (!process.env.TEST_DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
const TEST_DB = process.env.TEST_DATABASE_URL;
const PASSWORD = "correct horse battery staple";

describe.skipIf(!TEST_DB)("blog (integration, real database)", () => {
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_DB, JWT_SECRET: "blog-test-secret-blog-test-secret-blog-123" });
  const db = createPrisma(TEST_DB!);
  const dir = mkdtempSync(join(tmpdir(), "itqaan-blog-int-"));
  const app = createApp({ env, logger: createLogger(env), db, storage: new LocalStorage(dir, "http://localhost:4000") });
  const tokens: Record<"ADMIN" | "EDITOR", string> = { ADMIN: "", EDITOR: "" };
  const as = (role: "ADMIN" | "EDITOR") => ({ Authorization: `Bearer ${tokens[role]}` });
  let cover: MediaItem;

  const upload = async () => {
    const png = await sharp({ create: { width: 80, height: 60, channels: 3, background: "#425aa8" } }).png().toBuffer();
    return (await request(app).post("/api/admin/media").set(as("EDITOR")).attach("file", png, "cover.png")).body.item as MediaItem;
  };
  const post = (overrides: Partial<BlogPostInput> = {}): BlogPostInput => ({
    title: "A practical guide to digital transformation",
    slug: "digital-transformation-guide",
    excerpt: "Moving from paper to digital tools doesn't have to be overwhelming.",
    coverMediaId: cover.id,
    body: [
      { type: "p", text: "Many organizations still run important work on paper forms. ".repeat(40) },
      { type: "h2", text: "Start with your processes" },
      { type: "ul", items: ["Write down how work flows", "Find the slowest steps"] },
    ],
    ...overrides,
  });
  const create = (body: BlogPostInput) => request(app).post("/api/admin/blog-posts").set(as("EDITOR")).send(body);
  const live = async () => (await request(app).get("/api/blog/posts").expect(200)).body as BlogPostListResponse;

  beforeAll(() => {
    const normalise = (url: string | undefined) => url?.replace(/\?.*$/, "").toLowerCase();
    if (normalise(TEST_DB) === normalise(process.env.DATABASE_URL)) throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL");
  });

  beforeEach(async () => {
    const [{ others }] = await db.$queryRaw<[{ others: bigint }]>`SELECT count(*) AS others FROM users WHERE email NOT LIKE '%@itqaan.test'`;
    if (others > 0n) throw new Error(`Refusing to wipe the test database: it contains ${others} non-test account(s)`);
    await db.$executeRawUnsafe('TRUNCATE TABLE "blog_posts", "blog_categories", "brand_settings", "media", "refresh_tokens", "users" CASCADE');
    for (const role of ["ADMIN", "EDITOR"] as const) {
      const email = `${role.toLowerCase()}@itqaan.test`;
      await db.user.create({ data: { name: `${role} Test`, email, role, passwordHash: await hashPassword(PASSWORD) } });
      tokens[role] = ((await request(app).post("/api/auth/login").send({ email, password: PASSWORD })).body as AuthSession).accessToken;
    }
    cover = await upload();
  });

  afterAll(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });

  it("requires a signed-in editor or admin", async () => {
    await request(app).get("/api/admin/blog-posts").expect(401);
    await request(app).post("/api/admin/blog-categories").send({ name: "x", slug: "x", color: "primary" }).expect(401);
  });

  it("keeps drafts private, publishes with reading time, and hides staff names", async () => {
    const draft = (await create(post()).expect(201)).body.item as BlogPost;
    expect(draft).toMatchObject({ status: "DRAFT", publishedAt: null, scheduled: false, authorName: "ITQAAN Team", updatedBy: { name: "EDITOR Test" } });
    expect((await live()).items).toEqual([]);

    const published = (await request(app).put(`/api/admin/blog-posts/${draft.id}`).set(as("EDITOR")).send(post({ status: "PUBLISHED" })).expect(200)).body
      .item as BlogPost;
    expect(published.publishedAt).not.toBeNull();
    expect(published.readingMinutes).toBe(2);

    const list = await live();
    expect(list.items.map((p) => p.slug)).toEqual(["digital-transformation-guide"]);
    expect(list.items[0]).not.toHaveProperty("body");
    const article = (await request(app).get("/api/blog/posts/digital-transformation-guide").expect(200)).body.item as BlogPost;
    expect(article.body).toHaveLength(3);
    expect(article.updatedBy).toBeNull();
  });

  it("schedules posts for a future date and reports when the next one goes live", async () => {
    const inAnHour = new Date(Date.now() + 3600_000).toISOString();
    const item = (await create(post({ status: "PUBLISHED", publishedAt: inAnHour })).expect(201)).body.item as BlogPost;
    expect(item.scheduled).toBe(true);
    const list = await live();
    expect(list.items).toEqual([]);
    expect(list.nextScheduledAt).toBe(inAnHour.replace(/\.\d{3}Z$/, (m) => m));
    await request(app).get("/api/blog/posts/digital-transformation-guide").expect(404);
    const scheduled = (await request(app).get("/api/admin/blog-posts?status=SCHEDULED").set(as("EDITOR"))).body.items as BlogPostSummary[];
    expect(scheduled.map((p) => p.id)).toEqual([item.id]);

    // A past date publishes straight away and is kept on later edits.
    const past = "2026-11-24T08:00:00.000Z";
    await request(app).put(`/api/admin/blog-posts/${item.id}`).set(as("EDITOR")).send(post({ status: "PUBLISHED", publishedAt: past })).expect(200);
    expect((await live()).items[0]?.publishedAt).toBe(past);
  });

  it("requires a cover and an article to publish, and validates blocks", async () => {
    const incomplete = await create(post({ status: "PUBLISHED", coverMediaId: null, body: [] })).expect(400);
    expect((incomplete.body.error.details as { path: string }[]).map((d) => d.path)).toEqual(["coverMediaId", "body"]);
    const badBlock = await create(post({ body: [{ type: "script", text: "x" } as never] })).expect(400);
    expect(badBlock.body.error.code).toBe("validation_error");
    await create(post({ body: [{ type: "ul", items: [] }] })).expect(400);
    await create(post({ body: [{ type: "image", mediaId: "abcdefghijklmnop" }] })).expect(400); // unknown image
  });

  it("allows only one featured post", async () => {
    const a = (await create(post({ featured: true })).expect(201)).body.item as BlogPost;
    const b = (await create(post({ slug: "second", featured: true })).expect(201)).body.item as BlogPost;
    expect(b.featured).toBe(true);
    expect(((await request(app).get(`/api/admin/blog-posts/${a.id}`).set(as("EDITOR"))).body.item as BlogPost).featured).toBe(false);
    await create(post()).expect(409); // slug taken
  });

  it("manages categories with colours and protects those in use", async () => {
    const cat = (await request(app).post("/api/admin/blog-categories").set(as("EDITOR")).send({ name: "Cloud", slug: "cloud", color: "#0171e3" }).expect(201)).body
      .item as BlogCategory;
    expect(cat.color).toBe("#0171E3");
    await request(app).post("/api/admin/blog-categories").set(as("EDITOR")).send({ name: "Bad", slug: "bad", color: "red" }).expect(400);
    const item = (await create(post({ categoryId: cat.id, status: "PUBLISHED" })).expect(201)).body.item as BlogPost;
    expect(item.category).toEqual({ id: cat.id, name: "Cloud", slug: "cloud", color: "#0171E3" });
    await request(app).delete(`/api/admin/blog-categories/${cat.id}`).set(as("EDITOR")).expect(403);
    await request(app).delete(`/api/admin/blog-categories/${cat.id}`).set(as("ADMIN")).expect(409);
  });

  it("returns images used in the article and protects them in the media library", async () => {
    const inline = await upload();
    const item = (await create(post({ status: "PUBLISHED", body: [{ type: "p", text: "Intro" }, { type: "image", mediaId: inline.id, caption: "Our team" }] })).expect(201))
      .body.item as BlogPost;
    expect(item.images[inline.id]?.url).toBe(inline.url);
    const blocked = await request(app).delete(`/api/admin/media/${inline.id}`).set(as("ADMIN")).expect(409);
    expect(blocked.body.error.message).toContain("(in the article)");
    const coverBlocked = await request(app).delete(`/api/admin/media/${cover.id}`).set(as("ADMIN")).expect(409);
    expect(coverBlocked.body.error.message).toContain("(cover)");
  });

  it("lists and filters in the dashboard; only admins delete", async () => {
    await create(post({ slug: "draft-one" }));
    await create(post({ slug: "live-one", status: "PUBLISHED", title: "Choosing web hosting" }));
    const all = (await request(app).get("/api/admin/blog-posts").set(as("EDITOR"))).body.items as BlogPostSummary[];
    expect(all.map((p) => p.slug)).toEqual(["draft-one", "live-one"]); // drafts (no date) first, then newest
    expect(((await request(app).get("/api/admin/blog-posts?search=hosting").set(as("EDITOR"))).body.items as BlogPostSummary[]).map((p) => p.slug)).toEqual(["live-one"]);
    expect(((await request(app).get("/api/admin/blog-posts?status=DRAFT").set(as("EDITOR"))).body.items as BlogPostSummary[]).map((p) => p.slug)).toEqual(["draft-one"]);
    await request(app).delete(`/api/admin/blog-posts/${all[0]!.id}`).set(as("EDITOR")).expect(403);
    await request(app).delete(`/api/admin/blog-posts/${all[0]!.id}`).set(as("ADMIN")).expect(204);
  });
});
