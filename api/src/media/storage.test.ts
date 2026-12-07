import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { loadEnv } from "../config/env.js";
import { LocalStorage, SupabaseStorage, createStorage, supabasePublicBase, type SupabaseBucket } from "./storage.js";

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

describe("SupabaseStorage", () => {
  const BASE = "https://abcdefgh.supabase.co/storage/v1/object/public/itqaan-media";
  const calls: { op: string; args: unknown[] }[] = [];
  let failWith: string | null = null;
  const bucket: SupabaseBucket = {
    upload: async (...args) => (calls.push({ op: "upload", args }), { error: failWith ? { message: failWith } : null }),
    remove: async (...args) => (calls.push({ op: "remove", args }), { error: failWith ? { message: failWith } : null }),
  };
  const storage = new SupabaseStorage(bucket, BASE);

  it("uploads with the right type, year-long caching and no overwrite; deletes by key", async () => {
    await storage.put(KEY, Buffer.from("img"), "image/webp");
    await storage.delete(KEY);
    expect(calls[0]).toEqual({
      op: "upload",
      args: [KEY, Buffer.from("img"), { contentType: "image/webp", cacheControl: "31536000", upsert: false }],
    });
    expect(calls[1]).toEqual({ op: "remove", args: [[KEY]] });
    expect(storage.publicUrl(KEY)).toBe(`${BASE}/${KEY}`);
  });

  it("reports Supabase errors instead of ignoring them", async () => {
    failWith = "The resource already exists";
    await expect(storage.put(KEY, Buffer.from("img"), "image/webp")).rejects.toThrow(/Supabase upload failed: The resource already exists/);
    await expect(storage.delete(KEY)).rejects.toThrow(/Supabase delete failed/);
    failWith = null;
  });

  it("refuses unsafe keys before calling Supabase", async () => {
    calls.length = 0;
    await expect(storage.put("../x.png", Buffer.from("x"), "image/png")).rejects.toThrow(/Refusing/);
    await expect(storage.delete("media/../../secrets.png")).rejects.toThrow(/Refusing/);
    expect(calls).toHaveLength(0);
  });
});

describe("createStorage", () => {
  const SECRET = { JWT_SECRET: "x".repeat(40) };
  const SUPA = { STORAGE_DRIVER: "supabase", SUPABASE_URL: "https://abcdefgh.supabase.co/", SUPABASE_SECRET_KEY: "sb_secret_" + "k".repeat(30) };

  it("uses local disk by default", () => {
    expect(createStorage(loadEnv({ ...SECRET })).driver).toBe("local");
  });

  it("uses Supabase when configured, with the bucket's public URL", () => {
    const storage = createStorage(loadEnv({ ...SECRET, ...SUPA }));
    expect(storage.driver).toBe("supabase");
    expect(storage.publicUrl(KEY)).toBe(`https://abcdefgh.supabase.co/storage/v1/object/public/itqaan-media/${KEY}`);
    expect(supabasePublicBase("https://x.supabase.co", "my-bucket")).toBe("https://x.supabase.co/storage/v1/object/public/my-bucket");
  });

  it("can serve files from a custom domain instead", () => {
    const storage = createStorage(loadEnv({ ...SECRET, ...SUPA, MEDIA_PUBLIC_BASE_URL: "https://media.itqanict.com/" }));
    expect(storage.publicUrl(KEY)).toBe(`https://media.itqanict.com/${KEY}`);
  });
});
