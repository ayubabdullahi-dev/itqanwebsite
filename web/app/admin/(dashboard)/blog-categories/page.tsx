import { Suspense } from "react";
import type { Metadata } from "next";

import type { BlogCategory } from "@itqaan/shared";

import { deleteBlogCategoryAction, saveBlogCategoryAction } from "@/app/admin/(dashboard)/blog/actions";
import { AdminPage } from "@/components/admin/AdminPage";
import CategoryManager from "@/components/admin/products/CategoryManager";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Blog categories" };

export default function BlogCategoriesPage() {
  return (
    <AdminPage>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Blog categories</h1>
      <p className="mt-1.5 text-muted-foreground">Topics for articles. Each category has a coloured pill on the blog.</p>
      <Suspense fallback={<div aria-busy aria-label="Loading categories" className="mt-6 h-64 animate-pulse rounded-2xl bg-muted" />}>
        <Categories />
      </Suspense>
    </AdminPage>
  );
}

async function Categories() {
  const user = await requireUser();
  const result = await api<{ items: BlogCategory[] }>("/admin/blog-categories", { accessToken: (await accessToken()) ?? undefined });
  if (!result.ok) {
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {result.error.message}
      </p>
    );
  }
  return (
    <CategoryManager
      initial={result.data.items.map(({ postCount, ...c }) => ({ ...c, count: postCount }))}
      canDelete={user.role === "ADMIN"}
      save={saveBlogCategoryAction}
      remove={deleteBlogCategoryAction}
      noun={["post", "posts"]}
      placeholder="e.g. Cloud"
      withColor
    />
  );
}
