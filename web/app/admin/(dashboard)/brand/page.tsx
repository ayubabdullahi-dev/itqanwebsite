import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { BrandSettings, MediaListResponse } from "@itqaan/shared";

import { AdminPage } from "@/components/admin/AdminPage";
import BrandForm from "@/components/admin/brand/BrandForm";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Brand identity" };

export default function BrandPage() {
  return (
    <AdminPage size="xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Brand identity</h1>
      <p className="mt-1.5 text-muted-foreground">
        The logo and the three brand colours used across the website and this dashboard. Changes go live as soon as you save.
      </p>
      <Suspense fallback={<div aria-busy aria-label="Loading brand settings" className="mt-6 h-[36rem] animate-pulse rounded-2xl bg-muted" />}>
        <BrandContent />
      </Suspense>
    </AdminPage>
  );
}

async function BrandContent() {
  const user = await requireUser();
  // Administrators only (the API enforces this too).
  if (user.role !== "ADMIN") notFound();

  const token = (await accessToken()) ?? undefined;
  const [brand, logos] = await Promise.all([
    api<BrandSettings>("/admin/brand", { accessToken: token }),
    api<MediaListResponse>("/admin/media?purpose=LOGO&pageSize=100", { accessToken: token }),
  ]);

  if (!brand.ok || !logos.ok) {
    const message = !brand.ok ? brand.error.message : !logos.ok ? logos.error.message : "";
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {message}
      </p>
    );
  }

  return <BrandForm initial={brand.data} logos={logos.data.items} />;
}
