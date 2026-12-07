import { Suspense } from "react";
import type { Metadata } from "next";

import PostForm from "@/components/admin/blog/PostForm";
import { accessToken, requireUser } from "@/lib/admin/session";

import { loadPostFormData } from "../load";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <Suspense fallback={<div aria-busy aria-label="Loading" className="mx-auto mt-6 h-[40rem] max-w-4xl animate-pulse rounded-2xl bg-muted" />}>
      <NewPost />
    </Suspense>
  );
}

async function NewPost() {
  const user = await requireUser();
  const data = await loadPostFormData((await accessToken()) ?? undefined);
  if (!data.ok) {
    return (
      <p role="alert" className="mx-auto mt-8 max-w-4xl rounded-2xl bg-destructive/10 px-5 py-4 text-sm font-medium text-destructive">
        {data.error}
      </p>
    );
  }
  return <PostForm post={null} categories={data.categories} media={data.media} canDelete={user.role === "ADMIN"} />;
}
