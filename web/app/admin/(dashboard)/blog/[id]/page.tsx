import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { BlogPost } from "@itqaan/shared";

import PostForm from "@/components/admin/blog/PostForm";
import { api } from "@/lib/admin/api";
import { accessToken, requireUser } from "@/lib/admin/session";

import { loadPostFormData } from "../load";

export const metadata: Metadata = { title: "Edit post" };

export default function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  return (
    <Suspense fallback={<div aria-busy aria-label="Loading" className="mx-auto mt-6 h-[40rem] max-w-4xl animate-pulse rounded-2xl bg-muted" />}>
      <EditPost params={params} />
    </Suspense>
  );
}

async function EditPost({ params }: Pick<PageProps<"/admin/blog/[id]">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/.test(id)) notFound();
  const token = (await accessToken()) ?? undefined;
  const [post, data] = await Promise.all([api<{ item: BlogPost }>(`/admin/blog-posts/${id}`, { accessToken: token }), loadPostFormData(token)]);
  if (!post.ok && post.status === 404) notFound();
  if (!post.ok || !data.ok) {
    return (
      <p role="alert" className="mx-auto mt-8 max-w-4xl rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {!post.ok ? post.error.message : !data.ok ? data.error : ""}
      </p>
    );
  }
  // Images used in the article may be older than the 100 newest in the library.
  const known = new Set(data.media.map((m) => m.id));
  const extra = Object.values(post.data.item.images)
    .filter((img) => !known.has(img.mediaId))
    .map((img) => ({ id: img.mediaId, url: img.url, width: img.width, height: img.height, altText: img.altText, blurDataUrl: img.blurDataUrl }));
  const media = [...data.media, ...(extra as typeof data.media)];
  return <PostForm post={post.data.item} categories={data.categories} media={media} canDelete={user.role === "ADMIN"} />;
}
