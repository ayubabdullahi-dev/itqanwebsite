import { describe, expect, it } from "vitest";

import { EnvError, loadEnv } from "./env.js";

describe("loadEnv", () => {
  it("applies safe defaults for local development", () => {
    const env = loadEnv({});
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
    expect(loadEnv({ DATABASE_URL: "", PORT: "" }).PORT).toBe(4000);
  });

  it("parses a comma-separated origin list and trims trailing slashes", () => {
    const env = loadEnv({ CORS_ORIGINS: " https://itqanict.com/ , https://admin.itqanict.com " });
    expect(env.CORS_ORIGINS).toEqual(["https://itqanict.com", "https://admin.itqanict.com"]);
  });

  it("rejects a non-Postgres database URL without echoing it", () => {
    try {
      loadEnv({ DATABASE_URL: "mysql://user:secret@host/db" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(EnvError);
      expect((error as Error).message).toContain("DATABASE_URL");
      expect((error as Error).message).not.toContain("secret");
    }
  });

  it("requires a database and https origins in production", () => {
    expect(() => loadEnv({ NODE_ENV: "production", CORS_ORIGINS: "http://itqanict.com" })).toThrowError(
      /DATABASE_URL: is required in production[\s\S]*CORS_ORIGINS: must use https/
    );
  });

  it("accepts a complete production configuration", () => {
    const env = loadEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://user:pass@ep-example.neon.tech/itqaan?sslmode=require",
      CORS_ORIGINS: "https://itqanict.com",
      TRUST_PROXY: "1",
    });
    expect(env.TRUST_PROXY).toBe(1);
  });
});
