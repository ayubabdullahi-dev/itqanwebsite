import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { type AuthSession, type MediaItem, type Partner } from "@itqaan/shared";

import { createApp } from "../app.js";
import { hashPassword } from "../auth/password.js";
import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { LocalStorage } from "../media/storage.js";

if (!process.env.TEST_DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
const TEST_DB = process.env.TEST_DATABASE_URL;
const PASSWORD = "correct horse battery staple";

describe.skipIf(!TEST_DB)("partners (integration, real database)", () => {
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_DB, JWT_SECRET: "partners-test-secret-partners-test-12" });
  const db = createPrisma(TEST_DB!);
  const dir = mkdtempSync(join(tmpdir(), "itqaan-partners-int-"));
  const app = createApp({ env, logger: createLogger(env), db, storage: new LocalStorage(dir, "http://localhost:4000") });
  const tokens: Record<"ADMIN" | "EDITOR", string> = { ADMIN: "", EDITOR: "" };
  const auth = (role: "ADMIN" | "EDITOR") => ({ Authorization: `Bearer ${tokens[role]}` });

  const uploadLogo = async () => {
    const png = await sharp({ create: { width: 400, height: 120, channels: 4, background: "#ffffff" } }).png().toBuffer();
    const res = await request(app).post("/api/admin/media").set(auth("ADMIN")).attach("file", png, "partner.png").field("purpose", "CONTENT").expect(201);
    return res.body.item as MediaItem;
  };

  beforeAll(() => {
    const normalise = (url: string | undefined) => url?.replace(/\?.*$/, "").toLowerCase();
    if (normalise(TEST_DB) === normalise(process.env.DATABASE_URL)) throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL");
  });

  beforeEach(async () => {
    const [{ others }] = await db.$queryRaw<[{ others: bigint }]>`SELECT count(*) AS others FROM users WHERE email NOT LIKE '%@itqaan.test'`;
    if (others > 0n) throw new Error(`Refusing to wipe the test database: it contains ${others} non-test account(s)`);
    await db.$executeRawUnsafe('TRUNCATE TABLE "partners", "brand_settings", "media", "refresh_tokens", "users" CASCADE');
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

  it("lists published partners publicly and hides drafts", async () => {
    const logo = await uploadLogo();
    await request(app)
      .post("/api/admin/partners")
      .set(auth("EDITOR"))
      .send({ name: "Live Co", tagline: "Services", logoId: logo.id, row: 1, sortOrder: 0, isPublished: true })
      .expect(201);
    await request(app)
      .post("/api/admin/partners")
      .set(auth("EDITOR"))
      .send({ name: "Draft Co", isPublished: false })
      .expect(201);

    const res = await request(app).get("/api/partners").expect(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].name).toBe("Live Co");
    expect(res.body.items[0].logo?.mediaId).toBe(logo.id);
  });

  it("lets editors create and update; only admins delete", async () => {
    const created = (
      await request(app).post("/api/admin/partners").set(auth("EDITOR")).send({ name: "Alpha", row: 2, sortOrder: 1 }).expect(201)
    ).body.item as Partner;

    await request(app)
      .put(`/api/admin/partners/${created.id}`)
      .set(auth("EDITOR"))
      .send({ name: "Alpha Systems", tagline: "Cloud", websiteUrl: null, logoId: null, row: 2, sortOrder: 1, isPublished: true })
      .expect(200);

    await request(app).delete(`/api/admin/partners/${created.id}`).set(auth("EDITOR")).expect(403);
    await request(app).delete(`/api/admin/partners/${created.id}`).set(auth("ADMIN")).expect(204);
  });
});