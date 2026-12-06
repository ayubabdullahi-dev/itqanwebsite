import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { createLogger } from "./lib/logger.js";
import type { PrismaClient } from "./lib/prisma.js";
import { errorHandler } from "./middleware/error-handler.js";
import { validate, validated } from "./middleware/validate.js";

const env = loadEnv({
  NODE_ENV: "test",
  CORS_ORIGINS: "http://localhost:3000,https://admin.example.com",
  JWT_SECRET: "test-secret-test-secret-test-secret-1234",
});
const logger = createLogger(env);
const fakeDb = (ok: boolean): PrismaClient =>
  ({ $queryRaw: () => (ok ? Promise.resolve([{ "?column?": 1 }]) : Promise.reject(new Error("down"))) }) as unknown as PrismaClient;
const app = (db: PrismaClient | null = null) => createApp({ env, logger, db });

describe("GET /api/health", () => {
  it("is ok without a database configured", async () => {
    const res = await request(app()).get("/api/health").expect(200);
    expect(res.body).toMatchObject({ status: "ok", service: "itqaan-api", database: "not_configured", environment: "test" });
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("reports the database as up", async () => {
    const res = await request(app(fakeDb(true))).get("/api/health").expect(200);
    expect(res.body.database).toBe("up");
  });

  it("returns 503 when the database is unreachable", async () => {
    const res = await request(app(fakeDb(false))).get("/api/health").expect(503);
    expect(res.body).toMatchObject({ status: "degraded", database: "down" });
  });
});

describe("errors", () => {
  it("returns JSON 404 for unknown routes", async () => {
    const res = await request(app()).get("/api/nope").expect(404);
    expect(res.body).toEqual({ error: { code: "not_found", message: "No route for GET /api/nope" } });
  });

  it("rejects malformed JSON with 400", async () => {
    const res = await request(app()).post("/api/health").set("Content-Type", "application/json").send("{bad").expect(400);
    expect(res.body.error.code).toBe("invalid_json");
  });

  it("rejects bodies over the size limit with 413", async () => {
    const big = JSON.stringify({ text: "x".repeat(150_000) });
    const res = await request(app()).post("/api/health").set("Content-Type", "application/json").send(big).expect(413);
    expect(res.body.error.code).toBe("payload_too_large");
  });

  it("hides internal errors behind a generic 500", async () => {
    const a = express();
    a.get("/boom", async () => {
      throw new Error("database password is hunter2");
    });
    a.use(errorHandler);
    const res = await request(a).get("/boom").expect(500);
    expect(res.body.error).toEqual({ code: "internal_error", message: "Something went wrong. Please try again." });
    expect(JSON.stringify(res.body)).not.toContain("hunter2");
  });
});

describe("security", () => {
  it("sets security headers and hides Express", async () => {
    const res = await request(app()).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["content-security-policy"]).toBeDefined();
    expect(res.headers["strict-transport-security"]).toBeDefined();
  });

  it("allows listed origins with CORS headers", async () => {
    const res = await request(app()).get("/api/health").set("Origin", "https://admin.example.com").expect(200);
    expect(res.headers["access-control-allow-origin"]).toBe("https://admin.example.com");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("rejects other origins with 403", async () => {
    const res = await request(app()).get("/api/health").set("Origin", "https://evil.example").expect(403);
    expect(res.body.error.code).toBe("origin_not_allowed");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("allows requests without an Origin (server-to-server)", async () => {
    await request(app()).get("/api/health").expect(200);
  });

  it("echoes a valid request id and replaces an unsafe one", async () => {
    const ok = await request(app()).get("/api/health").set("X-Request-Id", "trace-12345678");
    expect(ok.headers["x-request-id"]).toBe("trace-12345678");
    const bad = await request(app()).get("/api/health").set("X-Request-Id", "<script>");
    expect(bad.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe("validate middleware", () => {
  const schemas = {
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({ name: z.string().min(2) }),
  };
  const a = express();
  a.use(express.json());
  a.post("/items/:id", validate(schemas), (_req, res) => {
    const { params, body } = validated(res, schemas);
    res.json({ id: params.id, name: body.name });
  });
  a.use(errorHandler);

  it("passes parsed, typed values to the route and strips unknown fields", async () => {
    const res = await request(a).post("/items/7").send({ name: "Clinic", admin: true }).expect(200);
    expect(res.body).toEqual({ id: 7, name: "Clinic" });
  });

  it("answers invalid input with field-level details", async () => {
    const res = await request(a).post("/items/abc").send({ name: "x" }).expect(400);
    expect(res.body.error.code).toBe("validation_error");
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toEqual(["id"]);
  });
});
