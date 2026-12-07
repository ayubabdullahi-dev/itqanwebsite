import { describe, expect, it } from "vitest";

import { EnvError, loadEnv } from "./env.js";

const SECRET = { JWT_SECRET: "x".repeat(40) };

describe("loadEnv", () => {
  it("applies safe defaults for local development", () => {
    const env = loadEnv({ ...SECRET });
    expect(env).toMatchObject({
      NODE_ENV: "development",
      PORT: 4000,
      CORS_ORIGINS: ["http://localhost:3000"],
      LOG_LEVEL: "info",
      TRUST_PROXY: 0,
    });
    expect(env.DATABASE_URL).toBeUndefined();
  });

  it("treats empty values as unset", () => {
    expect(loadEnv({ ...SECRET, DATABASE_URL: "", PORT: "" }).PORT).toBe(4000);
  });

  it("parses a comma-separated origin list and trims trailing slashes", () => {
    const env = loadEnv({ ...SECRET, CORS_ORIGINS: " https://itqanict.com/ , https://admin.itqanict.com " });
    expect(env.CORS_ORIGINS).toEqual(["https://itqanict.com", "https://admin.itqanict.com"]);
  });

  it("rejects a non-Postgres database URL without echoing it", () => {
    try {
      loadEnv({ ...SECRET, DATABASE_URL: "mysql://user:secret@host/db" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(EnvError);
      expect((error as Error).message).toContain("DATABASE_URL");
      expect((error as Error).message).not.toContain("secret");
    }
  });

  it("requires a database and https origins in production", () => {
    expect(() => loadEnv({ ...SECRET, NODE_ENV: "production", CORS_ORIGINS: "http://itqanict.com" })).toThrowError(
      /DATABASE_URL: is required in production[\s\S]*CORS_ORIGINS: must use https/
    );
  });

  it("accepts a complete production configuration", () => {
    const env = loadEnv({
      ...SECRET,
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://user:pass@ep-example.neon.tech/itqaan?sslmode=require",
      CORS_ORIGINS: "https://itqanict.com",
      TRUST_PROXY: "1",
      STORAGE_DRIVER: "supabase",
      SUPABASE_URL: "https://abcdefgh.supabase.co",
      SUPABASE_SECRET_KEY: "sb_secret_" + "k".repeat(30),
    });
    expect(env.TRUST_PROXY).toBe(1);
  });

  it("requires a long JWT secret and applies token lifetimes", () => {
    expect(() => loadEnv({})).toThrowError(/JWT_SECRET/);
    expect(() => loadEnv({ JWT_SECRET: "too-short" })).toThrowError(/at least 32 characters/);
    const env = loadEnv({ ...SECRET });
    expect(env.ACCESS_TOKEN_TTL_SECONDS).toBe(900);
    expect(env.REFRESH_TOKEN_TTL_DAYS).toBe(30);
  });

  it("requires Supabase storage in production and its settings whenever it is chosen", () => {
    expect(() =>
      loadEnv({ ...SECRET, NODE_ENV: "production", DATABASE_URL: "postgresql://u:p@h/db", CORS_ORIGINS: "https://itqanict.com" })
    ).toThrowError(/STORAGE_DRIVER: must be supabase in production/);
    expect(() => loadEnv({ ...SECRET, STORAGE_DRIVER: "supabase" })).toThrowError(/SUPABASE_URL[\s\S]*SUPABASE_SECRET_KEY/);
    expect(() =>
      loadEnv({ ...SECRET, STORAGE_DRIVER: "supabase", SUPABASE_URL: "http://abcdefgh.supabase.co", SUPABASE_SECRET_KEY: "k".repeat(30) })
    ).toThrowError(/SUPABASE_URL/);
    expect(() => loadEnv({ ...SECRET, SUPABASE_STORAGE_BUCKET: "Bad Bucket!" })).toThrowError(/SUPABASE_STORAGE_BUCKET/);
    expect(loadEnv({ ...SECRET }).STORAGE_DRIVER).toBe("local");
  });
});
