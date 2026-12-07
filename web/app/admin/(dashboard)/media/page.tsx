import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { MEDIA_PURPOSES, type MediaListResponse, type MediaPurposeValue } from "@itqaan/shared";

import { AdminPage } from "@/components/admin/AdminPage";
import MediaLibrary from "@/components/admin/media/MediaLibrary";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Media library" };

const PAGE_SIZE = 24;

/** The heading renders at once; the library (session + API data) streams in. */
export default function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  return (
    <AdminPage size="xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Media library</h1>
      <p className="mt-1.5 text-muted-foreground">Images for products, sub-products, blog posts and the logo.</p>
      <Suspense fallback={<LibrarySkeleton />}>
        <MediaContent searchParams={searchParams} />
      </Suspense>
    </AdminPage>
  );
}

function LibrarySkeleton() {
  return (
    <div aria-busy aria-label="Loading images" className="mt-6 space-y-6">
      <div className="h-56 animate-pulse rounded-2xl bg-muted" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}

async function MediaContent({ searchParams }: Pick<PageProps<"/admin/media">, "searchParams">) {
  const user = await requireUser();
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const purpose = typeof params.purpose === "string" && (MEDIA_PURPOSES as readonly string[]).includes(params.purpose)
    ? (params.purpose as MediaPurposeValue)
    : undefined;
  const page = Math.max(1, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1);

  const query = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (search) query.set("search", search);
  if (purpose) query.set("purpose", purpose);
  const result = await api<MediaListResponse>(`/admin/media?${query}`, { accessToken: (await accessToken()) ?? undefined });

  const pages = result.ok ? Math.max(1, Math.ceil(result.data.total / PAGE_SIZE)) : 1;
  const pageHref = (p: number) => {
    const q = new URLSearchParams();
    if (search) q.set("q", search);
    if (purpose) q.set("purpose", purpose);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return `/admin/media${s ? `?${s}` : ""}`;
  };

  return (
    <>
      {result.ok ? (
        <MediaLibrary
          key={`${search}|${purpose ?? ""}|${page}`}
          initial={result.data}
          canUploadLogos={user.role === "ADMIN"}
          search={search}
          purpose={purpose ?? ""}
        />
      ) : (
        <p role="alert" className="mt-8 rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
          {result.error.message}
        </p>
      )}

      {result.ok && pages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-2 text-sm">
          <PageLink href={pageHref(page - 1)} disabled={page <= 1} label="Previous page">
            <ChevronLeft aria-hidden className="size-4" />
          </PageLink>
          <span className="px-3 text-muted-foreground">
            Page {page} of {pages}
          </span>
          <PageLink href={pageHref(page + 1)} disabled={page >= pages} label="Next page">
            <ChevronRight aria-hidden className="size-4" />
          </PageLink>
        </nav>
      )}
    </>
  );
}

function PageLink({ href, disabled, label, children }: { href: string; disabled: boolean; label: string; children: React.ReactNode }) {
  const cls = "flex size-10 items-center justify-center rounded-xl ring-1 ring-border transition";
  return disabled ? (
    <span aria-disabled aria-label={label} className={cn(cls, "opacity-40")}>
      {children}
    </span>
  ) : (
    <Link href={href} aria-label={label} className={cn(cls, "hover:bg-muted")}>
      {children}
    </Link>
  );
}
