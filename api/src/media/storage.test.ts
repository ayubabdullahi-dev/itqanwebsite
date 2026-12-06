import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { afterAll, describe, expect, it } from "vitest";

import { loadEnv } from "../config/env.js";
import { IMMUTABLE_CACHE, LocalStorage, S3Storage, createStorage } from "./storage.js";

const KEY = "media/2026/12/abc123def456.webp";

describe("LocalStorage", () => {
  const dir = mkdtempSync(join(tmpdir(), "itqaan-media-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const storage = new LocalStorage(dir, "http://localhost:4000");

  it("writes, serves at a public URL and deletes files", async () => {
    await storage.put(KEY, Buffer.from("data"));
    expect(readFileSync(join(dir, KEY), "utf8")).toBe("data");
    expect(storage.publicUrl(KEY)).toBe(`http://localhost:4000/${KEY}`);
    await storage.delete(KEY);
    expect(existsSync(join(dir, KEY))).toBe(false);
    await storage.delete(KEY); // deleting again is fine
  });

  it("never overwrites an existing file", async () => {
    await storage.put("media/2026/12/zzz.png", Buffer.from("first"));
    await expect(storage.put("media/2026/12/zzz.png", Buffer.from("second"))).rejects.toThrow();
  });

  it.each(["../../etc/passwd", "media/2026/12/../../x.png", "media/2026/12/a.svg", "/abs/path.png", "media/2026/12/A B.png"])(
    "refuses unsafe key %s",
    async (key) => {
      await expect(storage.put(key, Buffer.from("x"))).rejects.toThrow(/Refusing/);
    }
  );
});

describe("S3Storage", () => {
  const sent: unknown[] = [];
  const client = { send: async (command: unknown) => void sent.push(command) };
  const storage = new S3Storage(client as never, "itqaan-media", "https://itqaan-media.s3.eu-central-1.amazonaws.com");

  it("uploads with the right type and long-lived caching, and deletes by key", async () => {
    await storage.put(KEY, Buffer.from("img"), "image/webp");
    await storage.delete(KEY);
    const [put, del] = sent as [PutObjectCommand, DeleteObjectCommand];
    expect(put).toBeInstanceOf(PutObjectCommand);
    expect(put.input).toMatchObject({ Bucket: "itqaan-media", Key: KEY, ContentType: "image/webp", CacheControl: IMMUTABLE_CACHE });
    expect(put.input).not.toHaveProperty("ACL");
    expect(del).toBeInstanceOf(DeleteObjectCommand);
    expect(del.input).toEqual({ Bucket: "itqaan-media", Key: KEY });
    expect(storage.publicUrl(KEY)).toBe(`https://itqaan-media.s3.eu-central-1.amazonaws.com/${KEY}`);
  });

  it("refuses unsafe keys before calling AWS", async () => {
    sent.length = 0;
    await expect(storage.put("../x.png", Buffer.from("x"), "image/png")).rejects.toThrow(/Refusing/);
    expect(sent).toHaveLength(0);
  });
});

describe("createStorage", () => {
  const SECRET = { JWT_SECRET: "x".repeat(40) };
  it("uses local disk by default and S3 when configured", () => {
    expect(createStorage(loadEnv({ ...SECRET })).driver).toBe("local");
    const s3 = createStorage(
      loadEnv({ ...SECRET, STORAGE_DRIVER: "s3", AWS_REGION: "eu-central-1", S3_BUCKET: "b", MEDIA_PUBLIC_BASE_URL: "https://cdn.example.com/" })
    );
    expect(s3.driver).toBe("s3");
    expect(s3.publicUrl(KEY)).toBe(`https://cdn.example.com/${KEY}`);
  });
});
