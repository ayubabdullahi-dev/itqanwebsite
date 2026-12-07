import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";

import { PUBLISH_STATUSES, type ProductCategory, type ProductListItem, type PublishStatus } from "@itqaan/shared";

import { AdminPage } from "@/components/admin/AdminPage";
import StatusBadge from "@/components/admin/products/StatusBadge";
import { dateTimeFormat } from "@/components/admin/media/format";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";
import { accentColors } from "@/lib/product-accent";
import { ProductIcon } from "@/lib/product-icons";

export const metadata: Metadata = { title: "Products" };

export default function ProductsAdminPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <AdminPage size="lg">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Products</h1>
          <p className="mt-1.5 text-muted-foreground">Product pages on the website. Only published products are visible to visitors.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          <Plus aria-hidden className="size-4" />
          New product
        </Link>
      </div>
      <Suspense fallback={<div aria-busy aria-label="Loading products" className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" />}>
        <ProductsTable searchParams={searchParams} />
      </Suspense>
    </AdminPage>
  );
}

const STATUS_LABEL: Record<PublishStatus, string> = { DRAFT: "Drafts", PUBLISHED: "Published", ARCHIVED: "Archived" };

async function ProductsTable({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  await requireUser();
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const status = typeof params.status === "string" && (PUBLISH_STATUSES as readonly string[]).includes(params.status) ? params.status : "";
  const categoryId = typeof params.category === "string" && /^[a-z0-9]{10,40}$/.test(params.category) ? params.category : "";

  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (categoryId) query.set("categoryId", categoryId);
  const token = (await accessToken()) ?? undefined;
  const [products, categories] = await Promise.all([
    api<{ items: ProductListItem[] }>(`/admin/products?${query}`, { accessToken: token }),
    api<{ items: ProductCategory[] }>("/admin/product-categories", { accessToken: token }),
  ]);
  if (!products.ok || !categories.ok) {
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {!products.ok ? products.error.message : !categories.ok ? categories.error.message : ""}
      </p>
    );
  }
  const items = products.data.items;
  const filtered = Boolean(search || status || categoryId);
  const field = "h-10 rounded-xl bg-card px-3 text-sm ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <div className="mt-6 space-y-4">
      <form method="get" action="/admin/products" className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search by name or web address</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={search} placeholder="Search by name or web address" className={`${field} w-full pl-9`} />
        </label>
        <select name="status" defaultValue={status} aria-label="Filter by status" className={field}>
          <option value="">All statuses</option>
          {PUBLISH_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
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
          {filtered ? "No products match these filters." : "No products yet. Create the first one."}
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {items.map((p) => {
            const colors = accentColors(p.accent);
            return (
              <li key={p.id}>
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: colors.accent, color: colors.accentForeground }}>
                    <ProductIcon name={p.icon} aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-medium">{p.name}</span>
                      {p.isSample && <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[0.65rem] font-semibold text-warning-foreground">Sample</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {p.category?.name ?? "No category"} · /products/{p.slug} · updated {dateTimeFormat.format(new Date(p.updatedAt))}
                      {p.updatedBy ? ` by ${p.updatedBy.name}` : ""}
                    </span>
                  </span>
                  <StatusBadge status={p.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
