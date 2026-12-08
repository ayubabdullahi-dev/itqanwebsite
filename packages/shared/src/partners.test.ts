import { describe, expect, it } from "vitest";

import { partnerInputSchema } from "./partners.ts";

describe("partner rules", () => {
  it("accepts a minimal partner and normalises optional fields", () => {
    const parsed = partnerInputSchema.parse({ name: "Cloud Systems" });
    expect(parsed.tagline).toBe("");
    expect(parsed.websiteUrl).toBeNull();
    expect(parsed.row).toBe(1);
    expect(parsed.isPublished).toBe(true);
  });

  it("requires a proper website URL when set", () => {
    expect(partnerInputSchema.safeParse({ name: "A", websiteUrl: "example.com" }).success).toBe(false);
    expect(partnerInputSchema.parse({ name: "A", websiteUrl: "https://example.com" }).websiteUrl).toBe("https://example.com");
  });
});