import { Suspense } from "react";
import type { Metadata } from "next";

import ProductForm from "@/components/admin/products/ProductForm";
import { loadProductFormData } from "@/components/admin/products/load-form-data";
import { accessToken, requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <Suspense fallback={<div aria-busy aria-label="Loading" className="mx-auto mt-6 h-[40rem] max-w-5xl animate-pulse rounded-2xl bg-muted" />}>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  const user = await requireUser();
  const data = await loadProductFormData((await accessToken()) ?? undefined);
  if (!data.ok) {
    return (
      <p role="alert" className="mx-auto mt-8 max-w-5xl rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {data.error}
      </p>
    );
  }
  return <ProductForm product={null} categories={data.categories} media={data.media} services={data.services} canDelete={user.role === "ADMIN"} />;
}
