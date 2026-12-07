import { z } from "zod";

import { hexColorSchema } from "./color.ts";

/**
 * Icons an editor can choose for a product or feature. Stored by name; the
 * website maps each name to its Lucide icon (web/lib/product-icons.ts).
 */
export const PRODUCT_ICON_NAMES = [
  "GraduationCap",
  "BookOpen",
  "Stethoscope",
  "HeartPulse",
  "Pill",
  "ShoppingCart",
  "Store",
  "Boxes",
  "Package",
  "Truck",
  "Building2",
  "Landmark",
  "Hotel",
  "Factory",
  "Briefcase",
  "Users",
  "UserCheck",
  "CalendarCheck",
  "Clock",
  "Wallet",
  "Banknote",
  "Receipt",
  "Calculator",
  "ChartLine",
  "ChartPie",
  "ClipboardList",
  "FileText",
  "MessageSquare",
  "Bell",
  "ShieldCheck",
  "Lock",
  "Smartphone",
  "Globe",
  "Cloud",
  "Database",
  "Settings",
  "Layers",
  "Sparkles",
] as const;
export type ProductIconName = (typeof PRODUCT_ICON_NAMES)[number];

/** Kinds of mini UI drawing shown beside each feature on the product page. */
export const SNIPPET_KINDS = ["chart", "list", "calendar", "receipt", "people", "stock"] as const;
export type SnippetKind = (typeof SNIPPET_KINDS)[number];

/**
 * Product accent colour (decision D6): a brand colour token, which follows
 * Brand identity changes (recommended), or a custom #RRGGBB colour.
 */
export const ACCENT_TOKENS = ["primary", "secondary", "accent"] as const;
export type AccentToken = (typeof ACCENT_TOKENS)[number];
export const productAccentSchema = z.union([z.enum(ACCENT_TOKENS), hexColorSchema]);

export const PUBLISH_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "At least 2 characters")
  .max(80, "At most 80 characters")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens, e.g. school-management");

/** Turns a name into a URL slug ("School Management" → "school-management"). */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

const idSchema = z.string().regex(/^[a-z0-9]{10,40}$/, "Invalid id");
const text = (max: number, label = "This field") =>
  z.string().trim().min(1, `${label} is required`).max(max, `Keep it under ${max} characters`);
const optionalText = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters`);

// ── Categories ────────────────────────────────────────────────────────────

export const productCategoryInputSchema = z.object({
  name: text(60, "Name"),
  slug: slugSchema,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});
export type ProductCategoryInput = z.input<typeof productCategoryInputSchema>;

export type ProductCategory = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  productCount: number;
};

// ── Products ──────────────────────────────────────────────────────────────

export const productScreenSchema = z.object({
  menu: z.array(text(20, "Menu item")).min(3, "Add at least 3 menu items").max(8, "At most 8 menu items"),
  stats: z
    .array(z.object({ label: text(20, "Label"), value: text(12, "Value") }))
    .min(1, "Add at least 1 figure")
    .max(4, "At most 4 figures"),
});

const titledText = (titleMax: number, textMax: number) => z.object({ title: text(titleMax, "Title"), text: text(textMax, "Text") });

export const productFeatureSchema = z.object({
  title: text(80, "Title"),
  text: text(300, "Text"),
  icon: z.enum(PRODUCT_ICON_NAMES),
  snippet: z.enum(SNIPPET_KINDS),
});

export const productFaqSchema = z.object({ question: text(200, "Question"), answer: text(1000, "Answer") });

export const productScreenshotSchema = z.object({ mediaId: idSchema, caption: optionalText(200).default("") });

/** POST /api/admin/products and PUT /api/admin/products/:id */
export const productInputSchema = z
  .object({
    name: text(80, "Name"),
    slug: slugSchema,
    categoryId: idSchema.nullable(),
    status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
    isSample: z.boolean().default(false),
    icon: z.enum(PRODUCT_ICON_NAMES),
    accent: productAccentSchema,
    statusLabel: optionalText(30).default(""),
    taglineLead: text(120, "Headline"),
    taglineRest: optionalText(160).default(""),
    description: text(600, "Description"),
    sectors: z.array(text(60, "Sector")).max(12, "At most 12 sectors").default([]),
    screen: productScreenSchema,
    benefits: z.array(titledText(60, 200)).max(6, "At most 6 benefits").default([]),
    features: z.array(productFeatureSchema).max(12, "At most 12 features").default([]),
    steps: z.array(titledText(60, 200)).max(8, "At most 8 steps").default([]),
    faqs: z.array(productFaqSchema).max(20, "At most 20 questions").default([]),
    relatedServiceSlug: slugSchema.nullable().default(null),
    coverMediaId: idSchema.nullable().default(null),
    screenshots: z.array(productScreenshotSchema).max(12, "At most 12 screenshots").default([]),
    seoTitle: optionalText(70).default(""),
    seoDescription: optionalText(170).default(""),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  })
  .superRefine((p, ctx) => {
    // A published page must be complete enough to look right on the website.
    if (p.status !== "PUBLISHED") return;
    if (p.features.length === 0) ctx.addIssue({ code: "custom", path: ["features"], message: "Add at least one feature before publishing" });
    if (p.benefits.length === 0) ctx.addIssue({ code: "custom", path: ["benefits"], message: "Add at least one benefit before publishing" });
  });
export type ProductInput = z.input<typeof productInputSchema>;
export type ProductData = z.output<typeof productInputSchema>;

/** GET /api/admin/products */
export const productListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(PUBLISH_STATUSES).optional(),
  categoryId: idSchema.optional(),
});

/** An image as the website needs it. */
export type ProductImage = {
  mediaId: string;
  url: string;
  width: number;
  height: number;
  altText: string;
  blurDataUrl: string;
  caption: string;
};

export type Product = Omit<ProductData, "coverMediaId" | "screenshots"> & {
  id: string;
  /** Published modules, in display order (public endpoints only; empty in the dashboard). */
  modules: PublicSubProduct[];
  category: { id: string; name: string; slug: string } | null;
  cover: ProductImage | null;
  screenshots: ProductImage[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  updatedBy: { name: string } | null;
};

/** Rows in the dashboard's product list. */
export type ProductListItem = Pick<
  Product,
  "id" | "name" | "slug" | "status" | "isSample" | "icon" | "accent" | "category" | "sortOrder" | "publishedAt" | "updatedAt" | "updatedBy"
>;

// ── Modules (sub-products, decision D4) ───────────────────────────────────
// A module is part of a product (e.g. "Fees & payments" in the School
// Management System). It is listed on the product page and has its own page
// at /products/<product>/<module>.

export const subProductFeatureSchema = z.object({
  title: text(80, "Title"),
  text: text(300, "Text"),
  icon: z.enum(PRODUCT_ICON_NAMES),
});

/** POST /api/admin/sub-products and PUT /api/admin/sub-products/:id */
export const subProductInputSchema = z
  .object({
    productId: idSchema,
    name: text(80, "Name"),
    slug: slugSchema,
    status: z.enum(PUBLISH_STATUSES).default("DRAFT"),
    icon: z.enum(PRODUCT_ICON_NAMES),
    summary: text(160, "Summary"),
    description: text(1000, "Description"),
    features: z.array(subProductFeatureSchema).max(12, "At most 12 features").default([]),
    faqs: z.array(productFaqSchema).max(12, "At most 12 questions").default([]),
    coverMediaId: idSchema.nullable().default(null),
    screenshots: z.array(productScreenshotSchema).max(8, "At most 8 screenshots").default([]),
    seoTitle: optionalText(70).default(""),
    seoDescription: optionalText(170).default(""),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  })
  .superRefine((m, ctx) => {
    if (m.status === "PUBLISHED" && m.features.length === 0) {
      ctx.addIssue({ code: "custom", path: ["features"], message: "Add at least one feature before publishing" });
    }
  });
export type SubProductInput = z.input<typeof subProductInputSchema>;
export type SubProductData = z.output<typeof subProductInputSchema>;

/** GET /api/admin/sub-products */
export const subProductListQuerySchema = z.object({
  productId: idSchema.optional(),
  status: z.enum(PUBLISH_STATUSES).optional(),
  search: z.string().trim().max(100).optional(),
});

export type SubProduct = Omit<SubProductData, "coverMediaId" | "screenshots"> & {
  id: string;
  product: { id: string; name: string; slug: string };
  cover: ProductImage | null;
  screenshots: ProductImage[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  updatedBy: { name: string } | null;
};

export type SubProductListItem = Pick<
  SubProduct,
  "id" | "name" | "slug" | "status" | "icon" | "summary" | "product" | "sortOrder" | "updatedAt" | "updatedBy"
>;

/** A published module as included with each published product (GET /api/products). */
export type PublicSubProduct = Omit<SubProduct, "product" | "productId" | "updatedBy" | "status" | "createdAt">;
