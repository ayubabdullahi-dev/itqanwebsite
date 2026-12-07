import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { Product } from "@itqaan/shared";

import ProductForm from "@/components/admin/products/ProductForm";
import { loadProductFormData } from "@/components/admin/products/load-form-data";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<div aria-busy aria-label="Loading" className="mx-auto mt-6 h-[40rem] max-w-5xl animate-pulse rounded-2xl bg-muted" />}>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function EditProduct({ params }: Pick<PageProps<"/admin/products/[id]">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/.test(id)) notFound();
  const token = (await accessToken()) ?? undefined;
  const [product, data] = await Promise.all([api<{ item: Product }>(`/admin/products/${id}`, { accessToken: token }), loadProductFormData(token)]);
  if (!product.ok && product.status === 404) notFound();
  if (!product.ok || !data.ok) {
    return (
      <p role="alert" className="mx-auto mt-8 max-w-5xl rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {!product.ok ? product.error.message : !data.ok ? data.error : ""}
      </p>
    );
  }
  return (
    <ProductForm
      product={product.data.item}
      categories={data.categories}
      media={data.media}
      services={data.services}
      canDelete={user.role === "ADMIN"}
    />
  );
}
