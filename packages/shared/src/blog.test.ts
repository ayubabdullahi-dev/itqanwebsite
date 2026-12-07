import { describe, expect, it } from "vitest";

import { articleBlockSchema, blogCategoryInputSchema, blogPostInputSchema, readingMinutes, type ArticleBlock } from "./blog.ts";

const base = { title: "A guide", slug: "a-guide", excerpt: "Short summary." };

describe("blog rules", () => {
  it("accepts only the known block types, with limits", () => {
    expect(articleBlockSchema.safeParse({ type: "p", text: "Hello" }).success).toBe(true);
    expect(articleBlockSchema.safeParse({ type: "image", mediaId: "cmxbw79u90003gguq1mtm6vmm" }).data).toEqual({
      type: "image",
      mediaId: "cmxbw79u90003gguq1mtm6vmm",
      caption: "",
    });
    for (const bad of [{ type: "html", text: "<script>" }, { type: "ul", items: [] }, { type: "h2", text: "x".repeat(161) }, { type: "image", mediaId: "../x" }]) {
      expect(articleBlockSchema.safeParse(bad).success).toBe(false);
    }
  });

  it("estimates reading time at about 220 words a minute", () => {
    const words = (n: number): ArticleBlock[] => [{ type: "p", text: Array.from({ length: n }, () => "word").join(" ") }];
    expect(readingMinutes([])).toBe(1);
    expect(readingMinutes(words(660))).toBe(3);
    expect(readingMinutes([{ type: "ul", items: ["one two", "three"] }])).toBe(1);
  });

  it("fills defaults and requires a cover and an article to publish", () => {
    expect(blogPostInputSchema.parse(base)).toMatchObject({ status: "DRAFT", authorName: "ITQAAN Team", featured: false, publishedAt: null, body: [] });
    const result = blogPostInputSchema.safeParse({ ...base, status: "PUBLISHED" });
    expect(result.error?.issues.map((i) => i.path.join("."))).toEqual(["coverMediaId", "body"]);
  });

  it("accepts ISO publish dates only", () => {
    expect(blogPostInputSchema.safeParse({ ...base, publishedAt: "2026-12-24T09:00:00.000Z" }).success).toBe(true);
    expect(blogPostInputSchema.safeParse({ ...base, publishedAt: "next tuesday" }).success).toBe(false);
  });

  it("checks category colours like product accents (decision D6)", () => {
    expect(blogCategoryInputSchema.parse({ name: "Cloud", slug: "cloud", color: "#0171e3" }).color).toBe("#0171E3");
    expect(blogCategoryInputSchema.safeParse({ name: "Cloud", slug: "cloud", color: "blue" }).success).toBe(false);
  });
});
