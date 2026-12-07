import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { AuthSession, MediaItem, Product, ProductCategory, ProductInput } from "@itqaan/shared";

import { createApp } from "../app.js";
import { hashPassword } from "../auth/password.js";
import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { LocalStorage } from "../media/storage.js";

if (!process.env.TEST_DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
const TEST_DB = process.env.TEST_DATABASE_URL;
const PASSWORD = "correct horse battery staple";

describe.skipIf(!TEST_DB)("products (integration, real database)", () => {
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_DB, JWT_SECRET: "products-test-secret-products-test-secret" });
  const db = createPrisma(TEST_DB!);
  const dir = mkdtempSync(join(tmpdir(), "itqaan-products-int-"));
  const app = createApp({ env, logger: createLogger(env), db, storage: new LocalStorage(dir, "http://localhost:4000") });
  const tokens: Record<"ADMIN" | "EDITOR", string> = { ADMIN: "", EDITOR: "" };
  const as = (role: "ADMIN" | "EDITOR") => ({ Authorization: `Bearer ${tokens[role]}` });

  const product = (overrides: Partial<ProductInput> = {}): ProductInput => ({
    name: "School Management System",
    slug: "school-management",
    categoryId: null,
    status: "DRAFT",
    icon: "GraduationCap",
    accent: "primary",
    taglineLead: "Run your whole school from one place.",
    taglineRest: "Students, fees and results.",
    description: "A complete system for schools.",
    sectors: ["Schools"],
    screen: { menu: ["Dashboard", "Students", "Fees"], stats: [{ label: "Students", value: "1,240" }] },
    benefits: [{ title: "One system", text: "No more spreadsheets." }],
    features: [{ title: "Attendance", text: "Mark attendance in seconds.", icon: "CalendarCheck", snippet: "calendar" }],
    steps: [{ title: "Setup", text: "We configure everything." }],
    faqs: [{ question: "Does it work on phones?", answer: "Yes." }],
    ...overrides,
  });
  const create = (body: ProductInput, role: "ADMIN" | "EDITOR" = "EDITOR") => request(app).post("/api/admin/products").set(as(role)).send(body);
  const upload = async (purpose: "CONTENT" | "LOGO" = "CONTENT") => {
    const png = await sharp({ create: { width: 64, height: 48, channels: 3, background: "#425aa8" } }).png().toBuffer();
    return (await request(app).post("/api/admin/media").set(as("ADMIN")).attach("file", png, "shot.png").field("purpose", purpose)).body.item as MediaItem;
  };
  const publicSlugs = async () => ((await request(app).get("/api/products").expect(200)).body.items as Product[]).map((p) => p.slug);

  beforeAll(() => {
    const normalise = (url: string | undefined) => url?.replace(/\?.*$/, "").toLowerCase();
    if (normalise(TEST_DB) === normalise(process.env.DATABASE_URL)) throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL");
  });

  beforeEach(async () => {
    const [{ others }] = await db.$queryRaw<[{ others: bigint }]>`SELECT count(*) AS others FROM users WHERE email NOT LIKE '%@itqaan.test'`;
    if (others > 0n) throw new Error(`Refusing to wipe the test database: it contains ${others} non-test account(s)`);
    await db.$executeRawUnsafe('TRUNCATE TABLE "product_images", "products", "product_categories", "brand_settings", "media", "refresh_tokens", "users" CASCADE');
    for (const role of ["ADMIN", "EDITOR"] as const) {
      const email = `${role.toLowerCase()}@itqaan.test`;
      await db.user.create({ data: { name: `${role} Test`, email, role, passwordHash: await hashPassword(PASSWORD) } });
      tokens[role] = ((await request(app).post("/api/auth/login").send({ email, password: PASSWORD })).body as AuthSession).accessToken;
    }
  });

  afterAll(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });

  it("requires a signed-in editor or admin for the dashboard endpoints", async () => {
    await request(app).get("/api/admin/products").expect(401);
    await request(app).post("/api/admin/products").send(product()).expect(401);
    await request(app).get("/api/admin/product-categories").expect(401);
  });

  it("keeps drafts off the website until they are published", async () => {
    const draft = (await create(product()).expect(201)).body.item as Product;
    expect(draft).toMatchObject({ status: "DRAFT", publishedAt: null, updatedBy: { name: "EDITOR Test" } });
    expect(await publicSlugs()).toEqual([]);
    await request(app).get("/api/products/school-management").expect(404);

    const published = (await request(app).put(`/api/admin/products/${draft.id}`).set(as("EDITOR")).send(product({ status: "PUBLISHED" })).expect(200))
      .body.item as Product;
    expect(published.publishedAt).not.toBeNull();
    expect(await publicSlugs()).toEqual(["school-management"]);
    const pub = (await request(app).get("/api/products/school-management").expect(200)).body.item as Product;
    expect(pub.updatedBy).toBeNull(); // staff names are not published

    // Editing keeps the first publication date; archiving hides it again.
    const edited = (await request(app).put(`/api/admin/products/${draft.id}`).set(as("EDITOR")).send(product({ status: "PUBLISHED", name: "School System" }))).body
      .item as Product;
    expect(edited.publishedAt).toBe(published.publishedAt);
    await request(app).put(`/api/admin/products/${draft.id}`).set(as("EDITOR")).send(product({ status: "ARCHIVED" })).expect(200);
    expect(await publicSlugs()).toEqual([]);
  });

  it("validates content, and requires features and benefits before publishing", async () => {
    const bad = await create(product({ slug: "Bad Slug!", accent: "red", icon: "NotAnIcon" as never })).expect(400);
    const paths = (bad.body.error.details as { path: string }[]).map((d) => d.path);
    expect(paths).toEqual(expect.arrayContaining(["slug", "accent", "icon"]));

    const incomplete = await create(product({ status: "PUBLISHED", features: [], benefits: [] })).expect(400);
    expect((incomplete.body.error.details as { path: string }[]).map((d) => d.path)).toEqual(["features", "benefits"]);
    await create(product({ status: "DRAFT", features: [], benefits: [] })).expect(201); // fine as a draft
  });

  it("normalises colours and refuses a slug that is already used", async () => {
    const item = (await create(product({ accent: "#5f8a17" })).expect(201)).body.item as Product;
    expect(item.accent).toBe("#5F8A17");
    const dupe = await create(product({ name: "Another" })).expect(409);
    expect(dupe.body.error.code).toBe("slug_taken");
  });

  it("manages categories and protects those still in use", async () => {
    const cat = (await request(app).post("/api/admin/product-categories").set(as("EDITOR")).send({ name: "Education", slug: "education" }).expect(201)).body
      .item as ProductCategory;
    await request(app).post("/api/admin/product-categories").set(as("EDITOR")).send({ name: "Other", slug: "education" }).expect(409);
    const item = (await create(product({ categoryId: cat.id, status: "PUBLISHED" })).expect(201)).body.item as Product;
    expect(item.category).toEqual({ id: cat.id, name: "Education", slug: "education" });

    const list = (await request(app).get("/api/admin/product-categories").set(as("EDITOR"))).body.items as ProductCategory[];
    expect(list[0]?.productCount).toBe(1);
    await request(app).delete(`/api/admin/product-categories/${cat.id}`).set(as("EDITOR")).expect(403); // admins only
    const blocked = await request(app).delete(`/api/admin/product-categories/${cat.id}`).set(as("ADMIN")).expect(409);
    expect(blocked.body.error.code).toBe("category_in_use");

    await request(app).put(`/api/admin/product-categories/${cat.id}`).set(as("EDITOR")).send({ name: "Schools", slug: "schools", sortOrder: 2 }).expect(200);
    expect(((await request(app).get("/api/products/school-management")).body.item as Product).category?.name).toBe("Schools");
    await create(product({ slug: "x-y", categoryId: "abcdefghijklmnop" })).expect(400);
  });

  it("stores the main image and ordered screenshots, and protects them in the media library", async () => {
    const [cover, a, b, logo] = [await upload(), await upload(), await upload(), await upload("LOGO")];
    const body = product({
      status: "PUBLISHED",
      coverMediaId: cover.id,
      screenshots: [
        { mediaId: b.id, caption: "Second upload, shown first" },
        { mediaId: a.id, caption: "" },
      ],
    });
    const item = (await create(body).expect(201)).body.item as Product;
    expect(item.cover?.mediaId).toBe(cover.id);
    expect(item.screenshots.map((s) => [s.mediaId, s.caption])).toEqual([
      [b.id, "Second upload, shown first"],
      [a.id, ""],
    ]);

    const inUse = await request(app).delete(`/api/admin/media/${a.id}`).set(as("ADMIN")).expect(409);
    expect(inUse.body.error.message).toContain("Product: School Management System (screenshot)");
    await request(app).delete(`/api/admin/media/${cover.id}`).set(as("ADMIN")).expect(409);

    // Logos and duplicates are refused.
    await create(product({ slug: "logo-cover", coverMediaId: logo.id })).expect(400);
    await create(product({ slug: "dupes", screenshots: [{ mediaId: a.id }, { mediaId: a.id }] })).expect(400);

    // Removing the screenshot frees the image.
    await request(app).put(`/api/admin/products/${item.id}`).set(as("EDITOR")).send({ ...body, screenshots: [{ mediaId: b.id }] }).expect(200);
    await request(app).delete(`/api/admin/media/${a.id}`).set(as("ADMIN")).expect(204);
  });

  it("lists, searches and filters in the dashboard; only admins delete", async () => {
    await create(product({ slug: "school", sortOrder: 2 }));
    await create(product({ name: "Clinic System", slug: "clinic", status: "PUBLISHED", sortOrder: 1 }));
    const all = (await request(app).get("/api/admin/products").set(as("EDITOR"))).body.items as Product[];
    expect(all.map((p) => p.slug)).toEqual(["clinic", "school"]);
    expect(((await request(app).get("/api/admin/products?search=CLINIC").set(as("EDITOR"))).body.items as Product[]).map((p) => p.slug)).toEqual(["clinic"]);
    expect(((await request(app).get("/api/admin/products?status=DRAFT").set(as("EDITOR"))).body.items as Product[]).map((p) => p.slug)).toEqual(["school"]);

    const id = all[0]!.id;
    await request(app).delete(`/api/admin/products/${id}`).set(as("EDITOR")).expect(403);
    await request(app).delete(`/api/admin/products/${id}`).set(as("ADMIN")).expect(204);
    await request(app).get(`/api/admin/products/${id}`).set(as("ADMIN")).expect(404);
  });
});
