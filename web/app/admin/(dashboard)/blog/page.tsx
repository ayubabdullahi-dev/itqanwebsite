import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus, Search, Star } from "lucide-react";

import type { BlogCategory, BlogPostSummary } from "@itqaan/shared";

import StatusBadge from "@/components/admin/products/StatusBadge";
import { dateTimeFormat } from "@/components/admin/media/format";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";
import { accentColors } from "@/lib/product-accent";

export const metadata: Metadata = { title: "Blog posts" };

const STATUSES = [
  ["DRAFT", "Drafts"],
  ["SCHEDULED", "Scheduled"],
  ["PUBLISHED", "Live"],
  ["ARCHIVED", "Archived"],
] as const;

export default function BlogPostsPage({ searchParams }: PageProps<"/admin/blog">) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Blog posts</h1>
          <p className="mt-1.5 text-muted-foreground">Write, schedule and publish articles. Visitors see live posts only.</p>
        </div>
        <Link href="/admin/blog/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
          <Plus aria-hidden className="size-4" />
          New post
        </Link>
      </div>
      <Suspense fallback={<div aria-busy aria-label="Loading posts" className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" />}>
        <Posts searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Posts({ searchParams }: Pick<PageProps<"/admin/blog">, "searchParams">) {
  await requireUser();
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const status = typeof params.status === "string" && STATUSES.some(([s]) => s === params.status) ? params.status : "";
  const categoryId = typeof params.category === "string" && /^[a-z0-9]{10,40}$/.test(params.category) ? params.category : "";
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (categoryId) query.set("categoryId", categoryId);
  const token = (await accessToken()) ?? undefined;
  const [posts, categories] = await Promise.all([
    api<{ items: BlogPostSummary[] }>(`/admin/blog-posts?${query}`, { accessToken: token }),
    api<{ items: BlogCategory[] }>("/admin/blog-categories", { accessToken: token }),
  ]);
  if (!posts.ok || !categories.ok) {
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {!posts.ok ? posts.error.message : !categories.ok ? categories.error.message : ""}
      </p>
    );
  }
  const items = posts.data.items;
  const field = "h-10 rounded-xl bg-card px-3 text-sm ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <div className="mt-6 space-y-4">
      <form method="get" action="/admin/blog" className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search by title or web address</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={search} placeholder="Search by title or web address" className={`${field} w-full pl-9`} />
        </label>
        <select name="status" defaultValue={status} aria-label="Filter by status" className={field}>
          <option value="">All statuses</option>
          {STATUSES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="category" defaultValue={categoryId} aria-label="Filter by category" className={field}>
          <option value="">All categories</option>
          {categories.data.items.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="h-10 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:bg-primary hover:text-primary-foreground">
          Apply
        </button>
      </form>

      {items.length === 0 ? (
        <p className="rounded-2xl bg-card px-6 py-12 text-center text-muted-foreground ring-1 ring-border">
          {search || status || categoryId ? "No posts match these filters." : "No posts yet. Write the first one."}
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {items.map((p) => {
            const colors = p.category ? accentColors(p.category.color) : null;
            return (
              <li key={p.id}>
                <Link href={`/admin/blog/${p.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-muted/50">
                  <span className="relative block h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
                    {p.cover && <Image src={p.cover.url} alt="" fill unoptimized sizes="5rem" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      {p.featured && <Star aria-label="Featured" className="size-4 shrink-0 fill-warning text-warning" />}
                      <span className="truncate font-medium">{p.title}</span>
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                      {p.category && colors && (
                        <span className="rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase" style={{ backgroundColor: colors.accent, color: colors.accentForeground }}>
                          {p.category.name}
                        </span>
                      )}
                      <span>
                        {p.publishedAt ? `${p.scheduled ? "Goes live" : "Published"} ${dateTimeFormat.format(new Date(p.publishedAt))}` : "Not published"} · {p.authorName}
                      </span>
                    </span>
                  </span>
                  {p.scheduled ? (
                    <span className="shrink-0 rounded-full bg-primary/12 px-2.5 py-1 text-xs font-semibold text-primary">Scheduled</span>
                  ) : (
                    <StatusBadge status={p.status} />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
