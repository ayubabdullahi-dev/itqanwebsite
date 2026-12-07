import { describe, expect, it } from "vitest";

import { productAccentSchema, productInputSchema, slugSchema, slugify, subProductInputSchema, type ProductInput } from "./products.ts";

const valid: ProductInput = {
  name: "School Management System",
  slug: "school-management",
  categoryId: null,
  icon: "GraduationCap",
  accent: "primary",
  taglineLead: "Run your whole school from one place.",
  description: "A complete system for schools.",
  screen: { menu: ["Dashboard", "Students", "Fees"], stats: [{ label: "Students", value: "1,240" }] },
};

describe("product rules", () => {
  it("turns names into clean web addresses", () => {
    expect(slugify("School Management System")).toBe("school-management-system");
    expect(slugify("Inventory & POS — Café!")).toBe("inventory-and-pos-cafe");
    expect(slugify("  --Hello--  ")).toBe("hello");
    expect(slugSchema.safeParse("Bad Slug").success).toBe(false);
    expect(slugSchema.parse("Clinic-Management")).toBe("clinic-management");
  });

  it("accepts brand colour tokens or hex colours only", () => {
    expect(productAccentSchema.parse("secondary")).toBe("secondary");
    expect(productAccentSchema.parse("#0171e3")).toBe("#0171E3");
    for (const bad of ["red", "#fff", "url(x)", "primary; color: red"]) expect(productAccentSchema.safeParse(bad).success).toBe(false);
  });

  it("fills sensible defaults for a draft", () => {
    const p = productInputSchema.parse(valid);
    expect(p).toMatchObject({ status: "DRAFT", isSample: false, sectors: [], features: [], screenshots: [], seoTitle: "", sortOrder: 0 });
  });

  it("requires features and benefits before publishing", () => {
    const result = productInputSchema.safeParse({ ...valid, status: "PUBLISHED" });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path.join("."))).toEqual(["features", "benefits"]);
  });

  it("checks the drawn app screen and list limits", () => {
    expect(productInputSchema.safeParse({ ...valid, screen: { menu: ["A", "B"], stats: [{ label: "x", value: "1" }] } }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...valid, faqs: Array.from({ length: 21 }, () => ({ question: "Q", answer: "A" })) }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...valid, features: [{ title: "T", text: "X", icon: "Nope", snippet: "chart" }] }).success).toBe(false);
  });
});

describe("module rules", () => {
  const moduleInput = {
    productId: "cmxbw79u90003gguq1mtm6vmm",
    name: "Fees & payments",
    slug: "fees",
    icon: "Wallet" as const,
    summary: "Invoices and balances at a glance.",
    description: "Issue invoices and record payments.",
  };

  it("fills defaults for a draft and requires a feature to publish", () => {
    expect(subProductInputSchema.parse(moduleInput)).toMatchObject({ status: "DRAFT", features: [], faqs: [], screenshots: [], sortOrder: 0 });
    const published = subProductInputSchema.safeParse({ ...moduleInput, status: "PUBLISHED" });
    expect(published.error?.issues.map((i) => i.path.join("."))).toEqual(["features"]);
  });

  it("checks the product id, summary length and screenshot limit", () => {
    expect(subProductInputSchema.safeParse({ ...moduleInput, productId: "../x" }).success).toBe(false);
    expect(subProductInputSchema.safeParse({ ...moduleInput, summary: "x".repeat(161) }).success).toBe(false);
    const shots = Array.from({ length: 9 }, (_, i) => ({ mediaId: `cmxbw79u90003gguq1mtm6v${String(i).padStart(3, "0")}` }));
    expect(subProductInputSchema.safeParse({ ...moduleInput, screenshots: shots }).success).toBe(false);
  });
});
