import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { AuthSession, MediaItem, Product, ProductInput, SubProduct, SubProductInput, SubProductListItem } from "@itqaan/shared";

import { createApp } from "../app.js";
import { hashPassword } from "../auth/password.js";
import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { LocalStorage } from "../media/storage.js";

if (!process.env.TEST_DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
const TEST_DB = process.env.TEST_DATABASE_URL;
const PASSWORD = "correct horse battery staple";

describe.skipIf(!TEST_DB)("product modules (integration, real database)", () => {
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_DB, JWT_SECRET: "modules-test-secret-modules-test-secret" });
  const db = createPrisma(TEST_DB!);
  const dir = mkdtempSync(join(tmpdir(), "itqaan-modules-int-"));
  const app = createApp({ env, logger: createLogger(env), db, storage: new LocalStorage(dir, "http://localhost:4000") });
  const tokens: Record<"ADMIN" | "EDITOR", string> = { ADMIN: "", EDITOR: "" };
  const as = (role: "ADMIN" | "EDITOR") => ({ Authorization: `Bearer ${tokens[role]}` });
  let school: Product;

  const productBody = (overrides: Partial<ProductInput> = {}): ProductInput => ({
    name: "School Management System",
    slug: "school-management",
    categoryId: null,
    status: "PUBLISHED",
    icon: "GraduationCap",
    accent: "primary",
    taglineLead: "Run your whole school from one place.",
    description: "A complete system for schools.",
    screen: { menu: ["Dashboard", "Students", "Fees"], stats: [{ label: "Students", value: "1,240" }] },
    benefits: [{ title: "One system", text: "No more spreadsheets." }],
    features: [{ title: "Attendance", text: "Mark attendance in seconds.", icon: "CalendarCheck", snippet: "calendar" }],
    ...overrides,
  });
  const moduleBody = (overrides: Partial<SubProductInput> = {}): SubProductInput => ({
    productId: school.id,
    name: "Fees & payments",
    slug: "fees",
    status: "DRAFT",
    icon: "Wallet",
    summary: "Invoices, payments and balances at a glance.",
    description: "Issue invoices, record payments and follow up outstanding balances.",
    features: [{ title: "Invoices", text: "Create invoices for every student in one go.", icon: "Receipt" }],
    faqs: [{ question: "Can parents pay online?", answer: "Yes, with a supported payment provider." }],
    ...overrides,
  });
  const create = (body: SubProductInput) => request(app).post("/api/admin/sub-products").set(as("EDITOR")).send(body);
  const publicModules = async (slug = "school-management") =>
    ((await request(app).get(`/api/products/${slug}`).expect(200)).body.item as Product).modules.map((m) => m.slug);

  beforeAll(() => {
    const normalise = (url: string | undefined) => url?.replace(/\?.*$/, "").toLowerCase();
    if (normalise(TEST_DB) === normalise(process.env.DATABASE_URL)) throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL");
  });

  beforeEach(async () => {
    const [{ others }] = await db.$queryRaw<[{ others: bigint }]>`SELECT count(*) AS others FROM users WHERE email NOT LIKE '%@itqaan.test'`;
    if (others > 0n) throw new Error(`Refusing to wipe the test database: it contains ${others} non-test account(s)`);
    await db.$executeRawUnsafe(
      'TRUNCATE TABLE "sub_product_images", "sub_products", "product_images", "products", "product_categories", "brand_settings", "media", "refresh_tokens", "users" CASCADE'
    );
    for (const role of ["ADMIN", "EDITOR"] as const) {
      const email = `${role.toLowerCase()}@itqaan.test`;
      await db.user.create({ data: { name: `${role} Test`, email, role, passwordHash: await hashPassword(PASSWORD) } });
      tokens[role] = ((await request(app).post("/api/auth/login").send({ email, password: PASSWORD })).body as AuthSession).accessToken;
    }
    school = (await request(app).post("/api/admin/products").set(as("EDITOR")).send(productBody()).expect(201)).body.item as Product;
  });

  afterAll(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });

  it("requires a signed-in editor or admin", async () => {
    await request(app).get("/api/admin/sub-products").expect(401);
    await request(app).post("/api/admin/sub-products").send({}).expect(401);
  });

  it("publishes modules with their product, in order, and hides drafts", async () => {
    const fees = (await create(moduleBody({ sortOrder: 2 })).expect(201)).body.item as SubProduct;
    expect(fees).toMatchObject({ status: "DRAFT", product: { slug: "school-management" }, updatedBy: { name: "EDITOR Test" } });
    expect(await publicModules()).toEqual([]);

    await request(app).put(`/api/admin/sub-products/${fees.id}`).set(as("EDITOR")).send(moduleBody({ status: "PUBLISHED", sortOrder: 2 })).expect(200);
    await create(moduleBody({ name: "Attendance", slug: "attendance", status: "PUBLISHED", sortOrder: 1 })).expect(201);
    await create(moduleBody({ name: "Exams", slug: "exams", status: "ARCHIVED" })).expect(201);
    expect(await publicModules()).toEqual(["attendance", "fees"]);

    const listed = ((await request(app).get("/api/products").expect(200)).body.items as Product[])[0]!;
    const pubFees = listed.modules.find((m) => m.slug === "fees")!;
    expect(pubFees).toMatchObject({ name: "Fees & payments", features: [{ title: "Invoices" }] });
    expect(pubFees).not.toHaveProperty("updatedBy");
  });

  it("keeps modules hidden while their product is not published", async () => {
    await create(moduleBody({ status: "PUBLISHED" })).expect(201);
    await request(app).put(`/api/admin/products/${school.id}`).set(as("EDITOR")).send(productBody({ status: "DRAFT" })).expect(200);
    await request(app).get("/api/products/school-management").expect(404);
    expect(((await request(app).get("/api/products")).body.items as Product[]).length).toBe(0);
  });

  it("allows the same web address in different products, but not twice in one", async () => {
    const clinic = (await request(app).post("/api/admin/products").set(as("EDITOR")).send(productBody({ name: "Clinic", slug: "clinic" }))).body.item as Product;
    await create(moduleBody()).expect(201);
    await create(moduleBody({ productId: clinic.id })).expect(201);
    const dupe = await create(moduleBody({ name: "Fees again" })).expect(409);
    expect(dupe.body.error.code).toBe("slug_taken");
  });

  it("validates content and references", async () => {
    const bad = await create(moduleBody({ slug: "Bad Slug", icon: "Nope" as never, summary: "" })).expect(400);
    expect((bad.body.error.details as { path: string }[]).map((d) => d.path)).toEqual(expect.arrayContaining(["slug", "icon", "summary"]));
    const incomplete = await create(moduleBody({ status: "PUBLISHED", features: [] })).expect(400);
    expect(incomplete.body.error.details[0].path).toBe("features");
    await create(moduleBody({ productId: "abcdefghijklmnop" })).expect(400);
  });

  it("stores images and protects them in the media library", async () => {
    const png = await sharp({ create: { width: 64, height: 48, channels: 3, background: "#425aa8" } }).png().toBuffer();
    const shot = (await request(app).post("/api/admin/media").set(as("EDITOR")).attach("file", png, "fees.png")).body.item as MediaItem;
    const fees = (await create(moduleBody({ coverMediaId: shot.id, screenshots: [] })).expect(201)).body.item as SubProduct;
    expect(fees.cover?.mediaId).toBe(shot.id);
    const blocked = await request(app).delete(`/api/admin/media/${shot.id}`).set(as("ADMIN")).expect(409);
    expect(blocked.body.error.message).toContain("Module: School Management System › Fees & payments (main image)");
  });

  it("lists by product; only admins delete; deleting a product removes its modules", async () => {
    await create(moduleBody());
    await create(moduleBody({ name: "Attendance", slug: "attendance" }));
    const items = (await request(app).get(`/api/admin/sub-products?productId=${school.id}`).set(as("EDITOR"))).body.items as SubProductListItem[];
    expect(items.map((m) => m.slug).sort()).toEqual(["attendance", "fees"]);

    await request(app).delete(`/api/admin/sub-products/${items[0]!.id}`).set(as("EDITOR")).expect(403);
    await request(app).delete(`/api/admin/sub-products/${items[0]!.id}`).set(as("ADMIN")).expect(204);

    await request(app).delete(`/api/admin/products/${school.id}`).set(as("ADMIN")).expect(204);
    expect(await db.subProduct.count()).toBe(0);
  });
});
