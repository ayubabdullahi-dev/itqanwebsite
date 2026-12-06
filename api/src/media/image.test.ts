import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { MEDIA_MAX_DIMENSION } from "@itqaan/shared";

import { HttpError } from "../lib/http-error.js";
import { processImage } from "./image.js";

const solid = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: { r: 66, g: 90, b: 168 } } });

const rejects = async (input: Buffer, purpose: "CONTENT" | "LOGO", status: number) => {
  const error = await processImage(input, purpose).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(HttpError);
  expect((error as HttpError).status).toBe(status);
};

describe("processImage", () => {
  it("re-encodes a JPEG, keeps its size and returns a blur preview", async () => {
    const out = await processImage(await solid(800, 600).jpeg().toBuffer(), "CONTENT");
    expect(out).toMatchObject({ mimeType: "image/jpeg", extension: "jpg", width: 800, height: 600 });
    expect(out.blurDataUrl).toMatch(/^data:image\/webp;base64,/);
    expect((await sharp(out.data).metadata()).format).toBe("jpeg");
  });

  it("strips metadata such as GPS location and camera details", async () => {
    const withExif = await solid(400, 300)
      .withExif({ IFD0: { Make: "SecretCam", Model: "X100" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "2/1 2/1 0/1" } })
      .jpeg()
      .toBuffer();
    expect((await sharp(withExif).metadata()).exif).toBeDefined();
    const out = await processImage(withExif, "CONTENT");
    const meta = await sharp(out.data).metadata();
    expect(meta.exif).toBeUndefined();
    expect(out.data.includes(Buffer.from("SecretCam"))).toBe(false);
  });

  it("applies the photo's rotation", async () => {
    const rotated = await solid(400, 200).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const out = await processImage(rotated, "CONTENT");
    expect([out.width, out.height]).toEqual([200, 400]);
  });

  it(`scales very large images to ${MEDIA_MAX_DIMENSION}px on the longest side`, async () => {
    const out = await processImage(await solid(4000, 1000).png().toBuffer(), "CONTENT");
    expect([out.width, out.height]).toEqual([MEDIA_MAX_DIMENSION, 640]);
  });

  it("stores AVIF as WebP", async () => {
    const out = await processImage(await solid(64, 64).avif().toBuffer(), "CONTENT");
    expect(out).toMatchObject({ mimeType: "image/webp", extension: "webp" });
  });

  it("refuses files that aren't images, whatever their name", async () => {
    await rejects(Buffer.from("<?php echo 'not an image'; ?>"), "CONTENT", 415);
  });

  it("refuses SVG (it can contain scripts)", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>');
    await rejects(svg, "CONTENT", 415);
  });

  it("refuses GIF", async () => {
    await rejects(await solid(10, 10).gif().toBuffer(), "CONTENT", 415);
  });

  it("applies the stricter logo rules (PNG or WebP only, 1 MB)", async () => {
    await rejects(await solid(100, 100).jpeg().toBuffer(), "LOGO", 415);
    const out = await processImage(await solid(400, 120).png().toBuffer(), "LOGO");
    expect(out.mimeType).toBe("image/png");
    await rejects(Buffer.alloc(1024 * 1024 + 1), "LOGO", 413);
  });

  it("refuses damaged images", async () => {
    const jpeg = await solid(200, 200).jpeg().toBuffer();
    await rejects(jpeg.subarray(0, 300), "CONTENT", 415);
  });
});
