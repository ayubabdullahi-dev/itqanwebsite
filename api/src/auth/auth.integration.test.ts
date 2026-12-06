import { existsSync } from "node:fs";

import express from "express";
import { SignJWT } from "jose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { AuthSession } from "@itqaan/shared";

import { createApp } from "../app.js";
import { loadEnv } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { createPrisma } from "../lib/prisma.js";
import { currentUser, requireAuth, requireRole } from "../middleware/auth.js";
import { errorHandler } from "../middleware/error-handler.js";
import { hashPassword } from "./password.js";
import { LOCK_MINUTES, MAX_FAILED_LOGINS } from "./auth.service.js";

// Integration tests use ONLY TEST_DATABASE_URL (never DATABASE_URL): they
// wipe the users table before each test.
if (!process.env.TEST_DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");
const TEST_DB = process.env.TEST_DATABASE_URL;

const SECRET = "integration-test-secret-integration-test-secret";
const PASSWORD = "correct horse battery staple";

describe.skipIf(!TEST_DB)("auth (integration, real database)", () => {
  const env = loadEnv({ NODE_ENV: "test", DATABASE_URL: TEST_DB, JWT_SECRET: SECRET });
  const db = createPrisma(TEST_DB!);
  const app = createApp({ env, logger: createLogger(env), db });

  const createUser = async (overrides: Partial<{ email: string; role: "ADMIN" | "EDITOR"; isActive: boolean }> = {}) =>
    db.user.create({
      data: {
        name: "Amina Test",
        email: overrides.email ?? "amina@itqaan.test",
        role: overrides.role ?? "ADMIN",
        isActive: overrides.isActive ?? true,
        passwordHash: await hashPassword(PASSWORD),
      },
    });
  const login = (email = "amina@itqaan.test", password = PASSWORD) =>
    request(app).post("/api/auth/login").send({ email, password });

  beforeAll(() => {
    // Safety: never run against the development/production database.
    const normalise = (url: string | undefined) => url?.replace(/\?.*$/, "").toLowerCase();
    if (normalise(TEST_DB) === normalise(process.env.DATABASE_URL)) {
      throw new Error("TEST_DATABASE_URL must not be the same as DATABASE_URL");
    }
  });

  beforeEach(async () => {
    // Safety: refuse to wipe a database that holds anything but test accounts
    // (some local servers ignore the database name in the URL).
    const [{ others }] = await db.$queryRaw<[{ others: bigint }]>`SELECT count(*) AS others FROM users WHERE email NOT LIKE '%@itqaan.test'`;
    if (others > 0n) throw new Error(`Refusing to wipe the test database: it contains ${others} non-test account(s)`);
    await db.$executeRawUnsafe('TRUNCATE TABLE "refresh_tokens", "users" CASCADE');
  });
  afterAll(async () => {
    await db.$disconnect();
  });

  describe("sign-in", () => {
    it("returns a session and never exposes the password hash", async () => {
      await createUser();
      const res = await login(" Amina@ITQAAN.test ", PASSWORD).expect(200);
      const session = res.body as AuthSession;
      expect(session.user).toMatchObject({ email: "amina@itqaan.test", role: "ADMIN", themePreference: "SYSTEM" });
      expect(session.accessToken.split(".")).toHaveLength(3);
      expect(session.refreshToken.length).toBeGreaterThanOrEqual(40);
      expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|\$2[aby]\$/);
      expect(res.headers["cache-control"]).toBe("no-store");
      // Only the hash of the refresh token is stored.
      const stored = await db.refreshToken.findFirstOrThrow();
      expect(stored.tokenHash).not.toBe(session.refreshToken);
    });

    it("gives the same answer for a wrong password and an unknown email", async () => {
      await createUser();
      const wrong = await login(undefined, "wrong password!").expect(401);
      const unknown = await login("nobody@itqaan.test").expect(401);
      expect(wrong.body).toEqual(unknown.body);
      expect(wrong.body.error.code).toBe("invalid_credentials");
    });

    it(`locks the account after ${MAX_FAILED_LOGINS} wrong passwords, revealing it only to the right password`, async () => {
      await createUser();
      for (let i = 0; i < MAX_FAILED_LOGINS; i++) await login(undefined, "wrong password!").expect(401);
      const user = await db.user.findUniqueOrThrow({ where: { email: "amina@itqaan.test" } });
      expect(user.lockedUntil!.getTime()).toBeGreaterThan(Date.now() + (LOCK_MINUTES - 1) * 60_000);
      await login(undefined, "wrong password!").expect(401);
      const locked = await login().expect(423);
      expect(locked.body.error.code).toBe("account_locked");
    });

    it("refuses disabled accounts", async () => {
      await createUser({ isActive: false });
      const res = await login().expect(403);
      expect(res.body.error.code).toBe("account_disabled");
    });

    it("validates the request body", async () => {
      const res = await request(app).post("/api/auth/login").send({ email: "not-an-email" }).expect(400);
      expect(res.body.error.code).toBe("validation_error");
    });
  });

  describe("access tokens", () => {
    it("authorise /me and reject missing, tampered and expired tokens", async () => {
      await createUser();
      const { accessToken } = (await login()).body as AuthSession;
      const me = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${accessToken}`).expect(200);
      expect(me.body.user.email).toBe("amina@itqaan.test");

      await request(app).get("/api/auth/me").expect(401);
      const tampered = accessToken.slice(0, -4) + (accessToken.endsWith("AAAA") ? "BBBB" : "AAAA");
      await request(app).get("/api/auth/me").set("Authorization", `Bearer ${tampered}`).expect(401);

      const expired = await new SignJWT({ role: "ADMIN", tv: 0 })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(me.body.user.id)
        .setIssuer("itqaan-api")
        .setAudience("itqaan-admin")
        .setExpirationTime(Math.floor(Date.now() / 1000) - 10)
        .sign(new TextEncoder().encode(SECRET));
      const res = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${expired}`).expect(401);
      expect(res.body.error.code).toBe("token_expired");
    });

    it("stop working immediately when the account is disabled", async () => {
      const user = await createUser();
      const { accessToken } = (await login()).body as AuthSession;
      await db.user.update({ where: { id: user.id }, data: { isActive: false } });
      await request(app).get("/api/auth/me").set("Authorization", `Bearer ${accessToken}`).expect(401);
    });
  });

  describe("refresh tokens", () => {
    it("rotate: each refresh returns a new pair and the old token stops working", async () => {
      await createUser();
      const first = (await login()).body as AuthSession;
      const second = (await request(app).post("/api/auth/refresh").send({ refreshToken: first.refreshToken }).expect(200)).body as AuthSession;
      expect(second.refreshToken).not.toBe(first.refreshToken);
      await request(app).get("/api/auth/me").set("Authorization", `Bearer ${second.accessToken}`).expect(200);
      const old = await db.refreshToken.findMany({ orderBy: { createdAt: "asc" } });
      expect(old[0]!.revokedAt).not.toBeNull();
      expect(old[0]!.replacedById).toBe(old[1]!.id);
    });

    it("tolerate a parallel refresh within the grace period", async () => {
      await createUser();
      const first = (await login()).body as AuthSession;
      await request(app).post("/api/auth/refresh").send({ refreshToken: first.refreshToken }).expect(200);
      await request(app).post("/api/auth/refresh").send({ refreshToken: first.refreshToken }).expect(200);
    });

    it("revoke the whole session when an old token is replayed later (theft)", async () => {
      await createUser();
      const first = (await login()).body as AuthSession;
      const second = (await request(app).post("/api/auth/refresh").send({ refreshToken: first.refreshToken })).body as AuthSession;
      // Pretend the rotation happened a minute ago, outside the grace window.
      await db.refreshToken.updateMany({ where: { revokedAt: { not: null } }, data: { revokedAt: new Date(Date.now() - 60_000) } });
      await request(app).post("/api/auth/refresh").send({ refreshToken: first.refreshToken }).expect(401);
      // The legitimate newer token is revoked too.
      await request(app).post("/api/auth/refresh").send({ refreshToken: second.refreshToken }).expect(401);
    });

    it("are rejected when unknown or expired", async () => {
      await createUser();
      await request(app).post("/api/auth/refresh").send({ refreshToken: "x".repeat(43) }).expect(401);
      const { refreshToken } = (await login()).body as AuthSession;
      await db.refreshToken.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
      await request(app).post("/api/auth/refresh").send({ refreshToken }).expect(401);
    });
  });

  describe("sign-out", () => {
    it("logout ends that session", async () => {
      await createUser();
      const { refreshToken } = (await login()).body as AuthSession;
      await request(app).post("/api/auth/logout").send({ refreshToken }).expect(204);
      await request(app).post("/api/auth/refresh").send({ refreshToken }).expect(401);
    });

    it("logout-all ends every session and invalidates access tokens at once", async () => {
      await createUser();
      const a = (await login()).body as AuthSession;
      const b = (await login()).body as AuthSession;
      await request(app).post("/api/auth/logout-all").set("Authorization", `Bearer ${a.accessToken}`).expect(204);
      await request(app).get("/api/auth/me").set("Authorization", `Bearer ${b.accessToken}`).expect(401);
      await request(app).post("/api/auth/refresh").send({ refreshToken: b.refreshToken }).expect(401);
    });
  });

  it("saves the theme preference", async () => {
    await createUser();
    const { accessToken } = (await login()).body as AuthSession;
    const res = await request(app)
      .patch("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ themePreference: "DARK" })
      .expect(200);
    expect(res.body.user.themePreference).toBe("DARK");
    await request(app).patch("/api/auth/me").set("Authorization", `Bearer ${accessToken}`).send({ themePreference: "PINK" }).expect(400);
  });

  it("requireRole allows only the listed roles (checked against the database)", async () => {
    await createUser({ email: "editor@itqaan.test", role: "EDITOR" });
    const { accessToken } = (await login("editor@itqaan.test")).body as AuthSession;
    const guarded = express();
    guarded.get("/admin-only", requireAuth(db, env), requireRole("ADMIN"), (_req, res) => res.json(currentUser(res)));
    guarded.get("/editors", requireAuth(db, env), requireRole("ADMIN", "EDITOR"), (_req, res) => res.json(currentUser(res)));
    guarded.use(errorHandler);
    await request(guarded).get("/admin-only").set("Authorization", `Bearer ${accessToken}`).expect(403);
    await request(guarded).get("/editors").set("Authorization", `Bearer ${accessToken}`).expect(200);
  });
});

describe("auth without a database", () => {
  it("answers 503 instead of failing obscurely", async () => {
    const env = loadEnv({ NODE_ENV: "test", JWT_SECRET: SECRET });
    const res = await request(createApp({ env, logger: createLogger(env), db: null }))
      .post("/api/auth/login")
      .send({ email: "a@b.co", password: "x" })
      .expect(503);
    expect(res.body.error.code).toBe("database_not_configured");
  });
});
