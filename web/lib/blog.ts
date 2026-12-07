import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import type { ArticleBlock, BlogPost, BlogPostListResponse, BlogPostSummary } from "@itqaan/shared";

import { apiBaseUrl } from "@/lib/admin/config";
import { accentColors } from "@/lib/product-accent";
import type { ProductPicture } from "@/lib/products";

/**
 * Blog posts for the public website, written in Admin → Blog posts and
 * served by the API (live posts only: published, with the date reached).
 * The /blog listing, every /blog/[slug] article and the homepage read here.
 */

/** Cache tag cleared by the dashboard whenever a post or category is saved. */
export const BLOG_CACHE_TAG = "blog";

/** Article content blocks (also used by the help center's code-written articles). */
export type Block = ArticleBlock;

export type PostCategory = { name: string; color: string; foreground: string };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  category: PostCategory | null;
  /** Publication date and time (ISO). */
  date: string;
  author: { name: string; role: string };
  cover: ProductPicture | null;
  featured: boolean;
  readingMinutes: number;
};

export type Article = Post & {
  body: Block[];
  /** Images used in image blocks, by media id. */
  images: Record<string, ProductPicture>;
  seoTitle: string;
  seoDescription: string;
};

function picture<T extends { url: string }>(image: T): T & { optimize: boolean } {
  const base = process.env.MEDIA_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  return { ...image, optimize: Boolean(base && image.url.startsWith(`${base}/media/`)) };
}

function toPost(p: BlogPostSummary): Post {
  const colors = p.category ? accentColors(p.category.color) : null;
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category && colors ? { name: p.category.name, color: colors.accent, foreground: colors.accentForeground } : null,
    date: p.publishedAt ?? p.updatedAt,
    author: { name: p.authorName, role: p.authorRole },
    cover: p.cover ? picture(p.cover) : null,
    featured: p.featured,
    readingMinutes: p.readingMinutes,
  };
}

/**
 * Seconds until the next scheduled post goes live (so the cached list
 * refreshes then), at most an hour and at least five minutes.
 */
function refreshAfter(nextScheduledAt: string | null): number {
  if (!nextScheduledAt) return 3600;
  const seconds = Math.ceil((new Date(nextScheduledAt).getTime() - Date.now()) / 1000);
  return Math.min(3600, Math.max(300, seconds));
}

async function fetchApi<T>(path: string): Promise<T | null> {
  const response = await fetch(`${apiBaseUrl()}/api${path}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(5000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
}

/** Live posts, newest first. Refreshed on save and when a scheduled post goes live. */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag(BLOG_CACHE_TAG);
  try {
    const data = (await fetchApi<BlogPostListResponse>("/blog/posts"))!;
    const revalidate = refreshAfter(data.nextScheduledAt);
    cacheLife({ stale: 300, revalidate, expire: Math.max(revalidate * 2, 86400) });
    return data.items.map(toPost);
  } catch (error) {
    console.warn(`[blog] Could not load posts: ${error instanceof Error ? error.message : String(error)}`);
    cacheLife("minutes");
    return [];
  }
}

/** One live article with its body, or null. */
export async function getPost(slug: string): Promise<Article | null> {
  "use cache";
  cacheTag(BLOG_CACHE_TAG);
  try {
    const data = await fetchApi<{ item: BlogPost }>(`/blog/posts/${encodeURIComponent(slug)}`);
    // Not live (yet): check again soon, in case it is scheduled.
    if (data) cacheLife("hours");
    else cacheLife("minutes");
    if (!data) return null;
    const p = data.item;
    return {
      ...toPost(p),
      body: p.body,
      images: Object.fromEntries(Object.entries(p.images).map(([id, img]) => [id, picture(img)])),
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
    };
  } catch (error) {
    console.warn(`[blog] Could not load post ${slug}: ${error instanceof Error ? error.message : String(error)}`);
    cacheLife("minutes");
    return null;
  }
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
