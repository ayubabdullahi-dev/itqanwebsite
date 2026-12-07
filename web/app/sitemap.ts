import type { MetadataRoute } from "next";

import { getPosts } from "@/lib/blog";
import { ALL_ARTICLES } from "@/lib/help";
import { getProducts } from "@/lib/products";
import { ALL_SERVICES } from "@/lib/services";
import { siteUrl } from "@/lib/site";

/**
 * /sitemap.xml: every public page, including the published products, their
 * modules and the live blog posts. Refreshed together with that content.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [products, posts] = await Promise.all([getProducts(), getPosts()]);
  const page = (path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: `${base}${path}`,
    priority,
    ...(lastModified ? { lastModified } : {}),
  });

  return [
    page("/", 1),
    page("/services", 0.8),
    ...ALL_SERVICES.map((s) => page(`/services/${s.slug}`, 0.7)),
    page("/products", 0.8),
    ...products.flatMap((p) => [page(`/products/${p.slug}`, 0.8), ...p.modules.map((m) => page(`/products/${p.slug}/${m.slug}`, 0.6))]),
    page("/blog", 0.7),
    ...posts.map((post) => page(`/blog/${post.slug}`, 0.6, post.date)),
    page("/about", 0.6),
    page("/contact", 0.6),
    page("/faqs", 0.5),
    page("/help-center", 0.5),
    ...ALL_ARTICLES.map((a) => page(`/help-center/${a.slug}`, 0.4)),
  ];
}
