import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { SubProduct } from "@itqaan/shared";

import { adminPageClass } from "@/components/admin/AdminPage";
import ModuleForm from "@/components/admin/products/ModuleForm";
import { cn } from "@/lib/utils";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";

import { loadModuleFormData } from "../load";

export const metadata: Metadata = { title: "Edit module" };

export default function EditModulePage({ params }: PageProps<"/admin/sub-products/[id]">) {
  return (
    <Suspense fallback={<div aria-busy aria-label="Loading" className={cn(adminPageClass(), "mt-6 h-[40rem] animate-pulse rounded-2xl bg-muted")} />}>
      <EditModule params={params} />
    </Suspense>
  );
}

async function EditModule({ params }: Pick<PageProps<"/admin/sub-products/[id]">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/.test(id)) notFound();
  const token = (await accessToken()) ?? undefined;
  const [item, data] = await Promise.all([api<{ item: SubProduct }>(`/admin/sub-products/${id}`, { accessToken: token }), loadModuleFormData(token)]);
  if (!item.ok && item.status === 404) notFound();
  if (!item.ok || !data.ok) {
    return (
      <p role="alert" className={cn(adminPageClass(), "mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive")}>
        {!item.ok ? item.error.message : !data.ok ? data.error : ""}
      </p>
    );
  }
  return <ModuleForm module={item.data.item} products={data.products} defaultProductId={null} media={data.media} canDelete={user.role === "ADMIN"} />;
}
