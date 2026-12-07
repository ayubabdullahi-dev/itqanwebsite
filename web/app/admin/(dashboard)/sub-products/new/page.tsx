import { Suspense } from "react";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import Link from "next/link";

import { adminPageClass } from "@/components/admin/AdminPage";
import ModuleForm from "@/components/admin/products/ModuleForm";
import { accessToken, requireUser } from "@/lib/admin/session";

import { loadModuleFormData } from "../load";

export const metadata: Metadata = { title: "New module" };

export default function NewModulePage({ searchParams }: PageProps<"/admin/sub-products/new">) {
  return (
    <Suspense fallback={<div aria-busy aria-label="Loading" className={cn(adminPageClass(), "mt-6 h-[40rem] animate-pulse rounded-2xl bg-muted")} />}>
      <NewModule searchParams={searchParams} />
    </Suspense>
  );
}

async function NewModule({ searchParams }: Pick<PageProps<"/admin/sub-products/new">, "searchParams">) {
  const user = await requireUser();
  const { product } = await searchParams;
  const data = await loadModuleFormData((await accessToken()) ?? undefined);
  if (!data.ok) {
    return (
      <p role="alert" className={cn(adminPageClass(), "mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive")}>
        {data.error}
      </p>
    );
  }
  if (data.products.length === 0) {
    return (
      <p className={cn(adminPageClass(), "mt-8 rounded-2xl bg-card px-6 py-12 text-center text-muted-foreground ring-1 ring-border")}>
        Modules belong to a product.{" "}
        <Link href="/admin/products/new" className="font-medium text-primary hover:underline">
          Create a product
        </Link>{" "}
        first.
      </p>
    );
  }
  const defaultProductId = typeof product === "string" && data.products.some((p) => p.id === product) ? product : null;
  return <ModuleForm module={null} products={data.products} defaultProductId={defaultProductId} media={data.media} canDelete={user.role === "ADMIN"} />;
}
