import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { AuthSession, MediaItem, MediaListResponse } from "@itqaan/shared";

import { createApp } from "../app.js";
import { hashPassword } from "../auth/password.js";
import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { LocalStorage } from "./storage.js";

if (!process.env.TEST_DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
const TEST_DB = process.env.TEST_DATABASE_URL;
const PASSWORD = "correct horse battery staple";

describe.skipIf(!TEST_DB)("media library (integration, real database)", () => {
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_DB, JWT_SECRET: "media-test-secret-media-test-secret-123" });
  const db = createPrisma(TEST_DB!);
  const dir = mkdtempSync(join(tmpdir(), "itqaan-media-int-"));
  const storage = new LocalStorage(dir, "http://localhost:4000");
  const app = createApp({ env, logger: createLogger(env), db, storage });
  const tokens: Record<"ADMIN" | "EDITOR", string> = { ADMIN: "", EDITOR: "" };

  const png = (w = 320, h = 200) => sharp({ create: { width: w, height: h, channels: 3, background: "#425aa8" } }).png().toBuffer();
  const uploadAs = (role: "ADMIN" | "EDITOR", file: Buffer, name = "photo.png", fields: Record<string, string> = {}) => {
    const req = request(app).post("/api/admin/media").set("Authorization", `Bearer ${tokens[role]}`).attach("file", file, name);
    for (const [k, v] of Object.entries(fields)) req.field(k, v);
    return req;
  };

  beforeAll(async () => {
    const normalise = (url: string | undefined) => url?.replace(/\?.*$/, "").toLowerCase();
    if (normalise(TEST_DB) === normalise(process.env.DATABASE_URL)) throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL");
  });

  beforeEach(async () => {
    const [{ others }] = await db.$queryRaw<[{ others: bigint }]>`SELECT count(*) AS others FROM users WHERE email NOT LIKE '%@itqaan.test'`;
    if (others > 0n) throw new Error(`Refusing to wipe the test database: it contains ${others} non-test account(s)`);
    await db.$executeRawUnsafe('TRUNCATE TABLE "media", "refresh_tokens", "users" CASCADE');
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

  it("requires a signed-in editor or admin", async () => {
    await request(app).get("/api/admin/media").expect(401);
    await request(app).post("/api/admin/media").attach("file", await png(), "a.png").expect(401);
  });

  it("uploads an image: stores the file, records details and serves it", async () => {
    const res = await uploadAs("EDITOR", await png(), "Team photo (final).png", { altText: "  Our team at work  " }).expect(201);
    const item = res.body.item as MediaItem;
    expect(item).toMatchObject({ width: 320, height: 200, mimeType: "image/png", altText: "Our team at work", purpose: "CONTENT", originalName: "Team photo final.png" });
    expect(item.uploadedBy?.name).toBe("EDITOR Test");
    expect(item.url).toMatch(/^http:\/\/localhost:4000\/media\/\d{4}\/\d{2}\/[a-z0-9]+\.png$/);

    const path = new URL(item.url).pathname;
    const served = await request(app).get(path).expect(200);
    expect(served.headers["content-type"]).toBe("image/png");
    expect(served.headers["cache-control"]).toContain("immutable");
    expect(served.headers["cross-origin-resource-policy"]).toBe("cross-origin");
    expect(served.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("refuses non-images, SVG and oversized files with clear errors", async () => {
    const fake = await uploadAs("EDITOR", Buffer.from("MZ executable pretending"), "invoice.png").expect(415);
    expect(fake.body.error.code).toBe("unsupported_file");
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    await uploadAs("EDITOR", svg, "logo.svg").expect(415);
    const huge = await uploadAs("EDITOR", Buffer.alloc(10 * 1024 * 1024 + 10), "huge.png").expect(413);
    expect(huge.body.error.code).toBe("file_too_large");
    await request(app).post("/api/admin/media").set("Authorization", `Bearer ${tokens.EDITOR}`).expect(400);
    expect(await db.media.count()).toBe(0);
  });

  it("lets only admins upload logos", async () => {
    await uploadAs("EDITOR", await png(), "logo.png", { purpose: "LOGO" }).expect(403);
    const res = await uploadAs("ADMIN", await png(400, 120), "logo.png", { purpose: "LOGO" }).expect(201);
    expect(res.body.item.purpose).toBe("LOGO");
  });

  it("lists newest first with paging, search and purpose filter", async () => {
    await uploadAs("EDITOR", await png(), "harbour.png", { altText: "Mogadishu harbour" }).expect(201);
    await uploadAs("EDITOR", await png(), "office.png", { altText: "Reef Tower office" }).expect(201);
    await uploadAs("ADMIN", await png(), "mark.png", { purpose: "LOGO" }).expect(201);

    const all = (await request(app).get("/api/admin/media?pageSize=2").set("Authorization", `Bearer ${tokens.EDITOR}`).expect(200)).body as MediaListResponse;
    expect(all.total).toBe(3);
    expect(all.items.map((i) => i.originalName)).toEqual(["mark.png", "office.png"]);
    const page2 = (await request(app).get("/api/admin/media?pageSize=2&page=2").set("Authorization", `Bearer ${tokens.EDITOR}`)).body as MediaListResponse;
    expect(page2.items.map((i) => i.originalName)).toEqual(["harbour.png"]);

    const found = (await request(app).get("/api/admin/media?search=HARBOUR").set("Authorization", `Bearer ${tokens.EDITOR}`)).body as MediaListResponse;
    expect(found.items.map((i) => i.originalName)).toEqual(["harbour.png"]);
    const logos = (await request(app).get("/api/admin/media?purpose=LOGO").set("Authorization", `Bearer ${tokens.EDITOR}`)).body as MediaListResponse;
    expect(logos.total).toBe(1);
  });

  it("updates alt text, then deletes the record and the file", async () => {
    const item = (await uploadAs("EDITOR", await png(), "x.png")).body.item as MediaItem;
    const patched = await request(app)
      .patch(`/api/admin/media/${item.id}`)
      .set("Authorization", `Bearer ${tokens.EDITOR}`)
      .send({ altText: "A blue square" })
      .expect(200);
    expect(patched.body.item.altText).toBe("A blue square");

    const file = join(dir, new URL(item.url).pathname.slice(1));
    expect(existsSync(file)).toBe(true);
    await request(app).delete(`/api/admin/media/${item.id}`).set("Authorization", `Bearer ${tokens.EDITOR}`).expect(204);
    expect(existsSync(file)).toBe(false);
    await request(app).get(`/api/admin/media/${item.id}`).set("Authorization", `Bearer ${tokens.EDITOR}`).expect(404);
    await request(app).get(new URL(item.url).pathname).expect(404);
  });

  it("validates ids and alt text", async () => {
    await request(app).get("/api/admin/media/..%2F..%2Fetc").set("Authorization", `Bearer ${tokens.EDITOR}`).expect(400);
    const item = (await uploadAs("EDITOR", await png(), "y.png")).body.item as MediaItem;
    await request(app)
      .patch(`/api/admin/media/${item.id}`)
      .set("Authorization", `Bearer ${tokens.EDITOR}`)
      .send({ altText: "x".repeat(301) })
      .expect(400);
  });
});
