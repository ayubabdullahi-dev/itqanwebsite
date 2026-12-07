import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import type { ProductListItem, SubProductListItem } from "@itqaan/shared";

import { AdminPage } from "@/components/admin/AdminPage";
import StatusBadge from "@/components/admin/products/StatusBadge";
import { dateTimeFormat } from "@/components/admin/media/format";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";
import { accentColors } from "@/lib/product-accent";
import { ProductIcon } from "@/lib/product-icons";

export const metadata: Metadata = { title: "Product modules" };

export default function ModulesPage({ searchParams }: PageProps<"/admin/sub-products">) {
  return (
    <AdminPage size="lg">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Product modules</h1>
      <p className="mt-1.5 text-muted-foreground">
        Parts of a product, such as Fees in the School Management System. Each published module is listed on its product page and has its own page.
      </p>
      <Suspense fallback={<div aria-busy aria-label="Loading modules" className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" />}>
        <ModulesList searchParams={searchParams} />
      </Suspense>
    </AdminPage>
  );
}

async function ModulesList({ searchParams }: Pick<PageProps<"/admin/sub-products">, "searchParams">) {
  await requireUser();
  const params = await searchParams;
  const productId = typeof params.product === "string" && /^[a-z0-9]{10,40}$/.test(params.product) ? params.product : "";
  const token = (await accessToken()) ?? undefined;
  const [modules, products] = await Promise.all([
    api<{ items: SubProductListItem[] }>(`/admin/sub-products${productId ? `?productId=${productId}` : ""}`, { accessToken: token }),
    api<{ items: ProductListItem[] }>("/admin/products", { accessToken: token }),
  ]);
  if (!modules.ok || !products.ok) {
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {!modules.ok ? modules.error.message : !products.ok ? products.error.message : ""}
      </p>
    );
  }
  const productById = new Map(products.data.items.map((p) => [p.id, p]));
  // Group by product, keeping the API's order (product order, then module order).
  const groups = new Map<string, SubProductListItem[]>();
  for (const m of modules.data.items) groups.set(m.product.id, [...(groups.get(m.product.id) ?? []), m]);
  const field = "h-10 rounded-xl bg-card px-3 text-sm ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form method="get" action="/admin/sub-products" className="flex flex-wrap items-center gap-3">
          <select name="product" defaultValue={productId} aria-label="Filter by product" className={field}>
            <option value="">All products</option>
            {products.data.items.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button type="submit" className="h-10 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:bg-primary hover:text-primary-foreground">
            Apply
          </button>
        </form>
        {products.data.items.length > 0 && (
          <Link
            href={`/admin/sub-products/new${productId ? `?product=${productId}` : ""}`}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            <Plus aria-hidden className="size-4" />
            New module
          </Link>
        )}
      </div>

      {products.data.items.length === 0 ? (
        <p className="rounded-2xl bg-card px-6 py-12 text-center text-muted-foreground ring-1 ring-border">
          Modules belong to a product.{" "}
          <Link href="/admin/products/new" className="font-medium text-primary hover:underline">
            Create a product
          </Link>{" "}
          first.
        </p>
      ) : groups.size === 0 ? (
        <p className="rounded-2xl bg-card px-6 py-12 text-center text-muted-foreground ring-1 ring-border">No modules yet.</p>
      ) : (
        [...groups].map(([pid, items]) => {
          const product = productById.get(pid);
          const colors = accentColors(product?.accent ?? "primary");
          return (
            <section key={pid} aria-labelledby={`group-${pid}`}>
              <h2 id={`group-${pid}`} className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                {product?.name ?? items[0]!.product.name}
                {product && <StatusBadge status={product.status} className="py-0.5 text-[0.65rem]" />}
              </h2>
              <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                {items.map((m) => (
                  <li key={m.id}>
                    <Link href={`/admin/sub-products/${m.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-muted/50">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: colors.accent, color: colors.accentForeground }}>
                        <ProductIcon name={m.icon} aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{m.name}</span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                          /products/{m.product.slug}/{m.slug} · updated {dateTimeFormat.format(new Date(m.updatedAt))}
                          {m.updatedBy ? ` by ${m.updatedBy.name}` : ""}
                        </span>
                      </span>
                      <StatusBadge status={m.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
