import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import {
  type Product as ApiProduct,
  type ProductIconName,
  type ProductImage,
  type PublicSubProduct,
  type SnippetKind,
} from "@itqaan/shared";

import { apiBaseUrl } from "@/lib/admin/config";
import { accentColors } from "@/lib/product-accent";
import { getService } from "@/lib/services";

/**
 * ITQAAN products for the public website, managed in Admin → Products and
 * served by the API (published products only). The /products pages, the
 * Products menu, the footer and the homepage all read from here.
 */

/** Cache tag cleared by the dashboard whenever a product or category is saved. */
export const PRODUCTS_CACHE_TAG = "products";

export type { SnippetKind };

/** An image with whether Next.js may optimise it (only from the configured media host). */
export type ProductPicture = ProductImage & { optimize: boolean };

export type Product = {
  slug: string;
  name: string;
  /** Category name, e.g. "Education" (empty if none). */
  category: string;
  icon: ProductIconName;
  /** CSS colour for the product's highlights: a brand token (follows Brand identity) or a hex colour. */
  accent: string;
  /** Readable text colour on the accent. */
  accentForeground: string;
  sample: boolean;
  /** Small status pill in the hero, e.g. "New" or "Coming soon". */
  status: string;
  /** Two-tone headline: bold part, then coloured continuation. */
  tagline: [string, string];
  description: string;
  sectors: string[];
  /** Labels used inside the drawn app screen. */
  screen: ApiProduct["screen"];
  benefits: ApiProduct["benefits"];
  features: ApiProduct["features"];
  steps: ApiProduct["steps"];
  faqs: ApiProduct["faqs"];
  /** Related ITQAAN service page. */
  service: { label: string; href: string } | null;
  cover: ProductPicture | null;
  screenshots: ProductPicture[];
  seoTitle: string;
  seoDescription: string;
  /** Published modules (decision D4), each with its own page. */
  modules: ProductModule[];
};

/** A product module (sub-product), shown at /products/<product>/<module>. */
export type ProductModule = Pick<PublicSubProduct, "slug" | "name" | "summary" | "description" | "features" | "faqs" | "seoTitle" | "seoDescription"> & {
  icon: ProductIconName;
  cover: ProductPicture | null;
  screenshots: ProductPicture[];
};

/** Short form used by the Products menu (a client component). */
export type ProductNavItem = Pick<Product, "slug" | "name" | "icon"> & { tagline: string };

function picture(image: ProductImage): ProductPicture {
  const base = process.env.MEDIA_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  return { ...image, optimize: Boolean(base && image.url.startsWith(`${base}/media/`)) };
}

function toView(p: ApiProduct): Product {
  const service = p.relatedServiceSlug ? getService(p.relatedServiceSlug) : null;
  return {
    slug: p.slug,
    name: p.name,
    category: p.category?.name ?? "",
    icon: p.icon,
    ...accentColors(p.accent),
    sample: p.isSample,
    status: p.statusLabel,
    tagline: [p.taglineLead, p.taglineRest],
    description: p.description,
    sectors: p.sectors,
    screen: p.screen,
    benefits: p.benefits,
    features: p.features,
    steps: p.steps,
    faqs: p.faqs,
    service: service ? { label: service.title, href: `/services/${service.slug}` } : null,
    cover: p.cover ? picture(p.cover) : null,
    screenshots: p.screenshots.map(picture),
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    modules: (p.modules ?? []).map((m) => ({
      slug: m.slug,
      name: m.name,
      icon: m.icon,
      summary: m.summary,
      description: m.description,
      features: m.features,
      faqs: m.faqs,
      cover: m.cover ? picture(m.cover) : null,
      screenshots: m.screenshots.map(picture),
      seoTitle: m.seoTitle,
      seoDescription: m.seoDescription,
    })),
  };
}

/**
 * Published products in display order. Cached and refreshed the moment a
 * product is saved in the dashboard. If the API can't be reached, the site
 * shows no products and tries again within minutes.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_CACHE_TAG);
  try {
    const response = await fetch(`${apiBaseUrl()}/api/products`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { items } = (await response.json()) as { items: ApiProduct[] };
    cacheLife("hours");
    return items.map(toView);
  } catch (error) {
    console.warn(`[products] Could not load products: ${error instanceof Error ? error.message : String(error)}`);
    cacheLife("minutes");
    return [];
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getProductNav(): Promise<ProductNavItem[]> {
  return (await getProducts()).map((p) => ({ slug: p.slug, name: p.name, icon: p.icon, tagline: p.tagline[0] }));
}

/** A published module of a published product, with its product. */
export async function getProductModule(productSlug: string, moduleSlug: string): Promise<{ product: Product; module: ProductModule } | null> {
  const product = await getProduct(productSlug);
  const productModule = product?.modules.find((m) => m.slug === moduleSlug);
  return product && productModule ? { product, module: productModule } : null;
}
