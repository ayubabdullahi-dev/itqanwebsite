import { Suspense } from "react";
import type { Metadata } from "next";

import type { ProductCategory } from "@itqaan/shared";

import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/(dashboard)/products/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import CategoryManager from "@/components/admin/products/CategoryManager";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Product categories" };

export default function ProductCategoriesPage() {
  return (
    <AdminPage size="md">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Product categories</h1>
      <p className="mt-1.5 text-muted-foreground">Group products by sector. The category shows on product cards and pages.</p>
      <Suspense fallback={<div aria-busy aria-label="Loading categories" className="mt-6 h-64 animate-pulse rounded-2xl bg-muted" />}>
        <CategoriesContent />
      </Suspense>
    </AdminPage>
  );
}

async function CategoriesContent() {
  const user = await requireUser();
  const result = await api<{ items: ProductCategory[] }>("/admin/product-categories", { accessToken: (await accessToken()) ?? undefined });
  if (!result.ok) {
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {result.error.message}
      </p>
    );
  }
  return (
    <CategoryManager
      initial={result.data.items.map(({ productCount, ...c }) => ({ ...c, count: productCount }))}
      canDelete={user.role === "ADMIN"}
      save={saveCategoryAction}
      remove={deleteCategoryAction}
      noun={["product", "products"]}
      placeholder="e.g. Education"
    />
  );
}
