"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, ImagePlus, LoaderCircle, Trash2 } from "lucide-react";

import { slugify, type ArticleBlock, type BlogCategory, type BlogPost, type BlogPostData, type MediaItem, type PublishStatus } from "@itqaan/shared";

import { deletePostAction, savePostAction } from "@/app/admin/(dashboard)/blog/actions";
import type { FieldError } from "@/app/admin/(dashboard)/products/actions";
import ArticleBody from "@/components/ArticleBody";
import { dateTimeFormat } from "@/components/admin/media/format";
import { Section, TextArea, TextField, inputClass } from "@/components/admin/products/FormParts";
import ImagePicker from "@/components/admin/products/ImagePicker";
import StatusBadge from "@/components/admin/products/StatusBadge";
import { cn } from "@/lib/utils";

import BlockEditor from "./BlockEditor";

type Form = BlogPostData;

const toForm = (p: BlogPost): Form => ({
  title: p.title,
  slug: p.slug,
  excerpt: p.excerpt,
  categoryId: p.categoryId,
  authorName: p.authorName,
  authorRole: p.authorRole,
  coverMediaId: p.cover?.mediaId ?? null,
  featured: p.featured,
  status: p.status,
  publishedAt: p.publishedAt,
  body: p.body,
  seoTitle: p.seoTitle,
  seoDescription: p.seoDescription,
});

const NEW_POST: Form = {
  title: "",
  slug: "",
  excerpt: "",
  categoryId: null,
  authorName: "ITQAAN Team",
  authorRole: "Technology Solutions",
  coverMediaId: null,
  featured: false,
  status: "DRAFT",
  publishedAt: null,
  body: [{ type: "p", text: "" }],
  seoTitle: "",
  seoDescription: "",
};

/** "2026-12-07T09:30" in the browser's time zone ↔ ISO. */
const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Drops empty list lines before saving (lists are typed one item per line). */
const cleanBody = (body: ArticleBlock[]): ArticleBlock[] =>
  body.map((b) => (b.type === "ul" || b.type === "ol" ? { ...b, items: b.items.map((i) => i.trim()).filter(Boolean) } : b));

const LABELS: Record<string, string> = {
  title: "Title",
  slug: "Web address",
  excerpt: "Excerpt",
  categoryId: "Category",
  authorName: "Author name",
  coverMediaId: "Cover image",
  publishedAt: "Publish date",
  body: "Article",
  seoTitle: "Search title",
  seoDescription: "Search description",
};
const describe = (path: string) => {
  const [head, index, field] = path.split(".");
  if (head === "body" && index) return `Article block ${Number(index) + 1}${field ? ` (${field === "items" ? "list" : field})` : ""}`;
  return LABELS[head ?? ""] ?? head ?? "";
};

/**
 * Write or edit a blog post: details, cover, the article in blocks (with a
 * preview), publishing now or on a date, and search-engine text.
 */
export default function PostForm({
  post,
  categories,
  media,
  canDelete,
}: {
  post: BlogPost | null;
  categories: BlogCategory[];
  media: MediaItem[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const initial = useMemo(() => (post ? toForm(post) : NEW_POST), [post]);
  const [form, setForm] = useState<Form>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [library, setLibrary] = useState(media);
  const [picking, setPicking] = useState<null | { target: "cover" } | { target: "block"; index: number }>(null);
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  // When the form opened: a publish date after this means "schedule".
  const [openedAt] = useState(() => Date.now());

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const err = (path: string) => errors.find((e) => e.path === path)?.message;
  const mediaById = useMemo(() => new Map(library.map((m) => [m.id, m])), [library]);
  const cover = form.coverMediaId ? mediaById.get(form.coverMediaId) : undefined;
  const savedLive = post?.status === "PUBLISHED" && !post.scheduled;
  const savedScheduled = Boolean(post?.scheduled);
  const future = Boolean(form.publishedAt && new Date(form.publishedAt).getTime() > openedAt);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function save(status: PublishStatus, successText: string) {
    setMessage(null);
    startTransition(async () => {
      const result = await savePostAction(post?.id ?? null, { ...form, status, body: cleanBody(form.body) });
      if (!result.ok) {
        setErrors(result.fields ?? []);
        setMessage({ kind: "error", text: result.error });
        document.getElementById("form-messages")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setErrors([]);
      setForm(toForm(result.data));
      setMessage({ kind: "ok", text: successText });
      if (!post) router.replace(`/admin/blog/${result.data.id}`);
      else router.refresh();
    });
  }

  function remove() {
    if (!post) return;
    startTransition(async () => {
      const result = await deletePostAction(post.id);
      if (!result.ok) {
        setConfirmDelete(false);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      router.replace("/admin/blog");
    });
  }

  const previewImages = Object.fromEntries(
    form.body.flatMap((b) => {
      const m = b.type === "image" ? mediaById.get(b.mediaId) : undefined;
      return m ? [[m.id, { mediaId: m.id, url: m.url, width: m.width, height: m.height, altText: m.altText, blurDataUrl: m.blurDataUrl, caption: "", optimize: false }]] : [];
    })
  );
  const button = "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:opacity-50";

  return (
    <div className="mx-auto max-w-4xl pb-28">
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" />
        All posts
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{post ? form.title || "Untitled post" : "New post"}</h1>
        {post &&
          (savedScheduled ? (
            <span className="rounded-full bg-primary/12 px-2.5 py-1 text-xs font-semibold text-primary">Scheduled</span>
          ) : (
            <StatusBadge status={post.status} />
          ))}
      </div>
      {post && (
        <p className="mt-1.5 text-sm text-muted-foreground">
          Last saved {dateTimeFormat.format(new Date(post.updatedAt))}
          {post.updatedBy ? ` by ${post.updatedBy.name}` : ""}
          {post.publishedAt ? ` · ${savedScheduled ? "goes live" : "published"} ${dateTimeFormat.format(new Date(post.publishedAt))}` : ""}
        </p>
      )}

      <div id="form-messages" className="mt-5 scroll-mt-24 empty:hidden">
        {message && (
          <div
            role={message.kind === "error" ? "alert" : "status"}
            className={cn("rounded-2xl px-5 py-4 text-sm", message.kind === "error" ? "bg-destructive/10 text-destructive" : "bg-success/12 text-success")}
          >
            <p className="font-semibold">{message.text}</p>
            {message.kind === "error" && errors.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5">
                {errors.map((e) => (
                  <li key={e.path + e.message}>
                    {describe(e.path)}: {e.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-6">
        <Section id="details" title="Details">
          <TextField
            label="Title"
            value={form.title}
            max={140}
            error={err("title")}
            placeholder="e.g. A practical guide to digital transformation"
            onChange={(v) => setForm((f) => ({ ...f, title: v, slug: slugTouched ? f.slug : slugify(v) }))}
          />
          <TextField
            label="Web address (slug)"
            value={form.slug}
            max={80}
            mono
            error={err("slug")}
            hint={form.slug ? `itqanict.com/blog/${form.slug}` : "Filled in from the title"}
            onChange={(v) => (setSlugTouched(true), set("slug", v))}
          />
          <TextArea label="Excerpt" value={form.excerpt} max={300} rows={2} error={err("excerpt")} hint="Shown on cards and under the title" onChange={(v) => set("excerpt", v)} />
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="category" className="text-sm font-medium">
                Category
              </label>
              <select id="category" value={form.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value || null)} className={cn(inputClass, "mt-1.5 h-10")}>
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <TextField label="Author name" value={form.authorName} max={80} error={err("authorName")} onChange={(v) => set("authorName", v)} />
            <TextField label="Author role" value={form.authorRole} max={80} error={err("authorRole")} onChange={(v) => set("authorRole", v)} />
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="mt-0.5 size-4 accent-[var(--primary)]" />
            <span>
              Featured
              <span className="block text-xs text-muted-foreground">Shown large at the top of the blog (replaces the current featured post)</span>
            </span>
          </label>
        </Section>

        <Section id="cover" title="Cover image" description="Shown on cards and at the top of the article (needed to publish).">
          {cover ? (
            <div className="flex flex-wrap items-end gap-3">
              <span className="relative block aspect-[4/3] w-60 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
                <Image src={cover.url} alt={cover.altText} fill unoptimized sizes="15rem" className="object-cover" />
              </span>
              <div className="space-y-2">
                <p className="max-w-xs text-xs text-muted-foreground">Alt text: {cover.altText || "none (add it in the media library)"}</p>
                <button type="button" onClick={() => setPicking({ target: "cover" })} className="h-9 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted">
                  Change
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setPicking({ target: "cover" })} className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted">
              <ImagePlus aria-hidden className="size-4" />
              Choose cover image
            </button>
          )}
          {err("coverMediaId") && <p className="text-xs text-destructive">{err("coverMediaId")}</p>}
        </Section>

        <section aria-labelledby="article-heading" className="scroll-mt-24 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="article-heading" className="font-semibold">
              Article
            </h2>
            <div role="tablist" aria-label="Article view" className="inline-flex rounded-xl bg-muted p-1">
              {(["Write", "Preview"] as const).map((label) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={preview === (label === "Preview")}
                  onClick={() => setPreview(label === "Preview")}
                  className={cn("h-8 rounded-lg px-3 text-sm font-medium transition", preview === (label === "Preview") ? "bg-card shadow-sm" : "text-muted-foreground")}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {err("body") && <p className="mt-2 text-xs text-destructive">{err("body")}</p>}
          <div className="mt-5">
            {preview ? (
              <article className="mx-auto max-w-[42rem] text-[1.075rem] leading-[1.75] text-foreground/80">
                <ArticleBody blocks={cleanBody(form.body).filter((b) => !("text" in b) || b.text.trim())} images={previewImages} />
              </article>
            ) : (
              <BlockEditor
                blocks={form.body}
                onChange={(body) => set("body", body)}
                errors={errors}
                mediaById={mediaById}
                onPickImage={(index) => setPicking({ target: "block", index })}
              />
            )}
          </div>
        </section>

        <Section id="publishing" title="Publishing" description="Leave the date empty to publish straight away, or choose a future date to schedule the post.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="publishedAt" className="text-sm font-medium">
                Publish date and time
              </label>
              <input
                id="publishedAt"
                type="datetime-local"
                value={toLocalInput(form.publishedAt)}
                onChange={(e) => set("publishedAt", e.target.value ? new Date(e.target.value).toISOString() : null)}
                className={cn(inputClass, "mt-1.5 h-10")}
              />
              <p className="mt-1 text-xs text-muted-foreground">{future ? "In the future: the post will go live then." : "Your local time."}</p>
            </div>
          </div>
        </Section>

        <Section id="seo" title="Search engines" description="Optional. Leave empty to use the title and excerpt.">
          <TextField label="Search title" value={form.seoTitle} max={70} error={err("seoTitle")} placeholder={`${form.title || "Post title"} | Itqaan`} onChange={(v) => set("seoTitle", v)} />
          <TextArea label="Search description" value={form.seoDescription} max={170} rows={2} error={err("seoDescription")} placeholder={form.excerpt} onChange={(v) => set("seoDescription", v)} />
        </Section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 px-5 py-3 sm:px-8">
          <p className="mr-auto text-sm text-muted-foreground">{dirty ? "Unsaved changes" : post ? "All changes saved" : "Not saved yet"}</p>
          {post && savedLive && (
            <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground">
              View on site
              <ExternalLink aria-hidden className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          {confirmDelete ? (
            <span className="flex items-center gap-2">
              <span className="text-sm">Delete permanently?</span>
              <button type="button" onClick={remove} disabled={pending} className="h-10 rounded-xl bg-destructive px-3 text-sm font-semibold text-destructive-foreground disabled:opacity-60">
                Yes, delete
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="h-10 rounded-xl px-3 text-sm ring-1 ring-border hover:bg-muted">
                Cancel
              </button>
            </span>
          ) : (
            <>
              {post && canDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label="Delete post"
                  className="flex size-10 items-center justify-center rounded-xl text-destructive ring-1 ring-destructive/30 transition hover:bg-destructive/10"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              )}
              {post && post.status !== "ARCHIVED" && (
                <button type="button" disabled={pending} onClick={() => save("ARCHIVED", "Archived. It's no longer on the website.")} className={cn(button, "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                  Archive
                </button>
              )}
              {post?.status === "PUBLISHED" ? (
                <>
                  <button type="button" disabled={pending} onClick={() => save("DRAFT", savedScheduled ? "Schedule cancelled. It's a draft again." : "Unpublished. It's now a draft.")} className={cn(button, "ring-1 ring-border hover:bg-muted")}>
                    {savedScheduled ? "Cancel schedule" : "Unpublish"}
                  </button>
                  <button
                    type="button"
                    disabled={pending || !dirty}
                    onClick={() => save("PUBLISHED", future ? "Saved. It will go live on the chosen date." : "Saved. The website shows the changes now.")}
                    className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")}
                  >
                    {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
                    Save changes
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={pending || (Boolean(post) && !dirty)}
                    onClick={() => save(post?.status === "ARCHIVED" ? "ARCHIVED" : "DRAFT", "Saved as a draft.")}
                    className={cn(button, "ring-1 ring-border hover:bg-muted")}
                  >
                    {post?.status === "ARCHIVED" ? "Save" : "Save draft"}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => save("PUBLISHED", future ? "Scheduled. It will go live on the chosen date." : "Published. It's live on the website.")}
                    className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")}
                  >
                    {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
                    {future ? "Schedule" : "Publish"}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <ImagePicker
        open={picking !== null}
        onClose={() => setPicking(null)}
        title={picking?.target === "cover" ? "Choose the cover image" : "Choose an image for the article"}
        library={library}
        selectedIds={form.coverMediaId ? [form.coverMediaId] : []}
        onUploaded={(item) => setLibrary((all) => [item, ...all])}
        onPick={(item) => {
          if (picking?.target === "cover") set("coverMediaId", item.id);
          else if (picking?.target === "block") {
            const index = picking.index;
            set(
              "body",
              form.body.map((b, i) => (i === index && b.type === "image" ? { ...b, mediaId: item.id } : b))
            );
          }
          setPicking(null);
        }}
      />
    </div>
  );
}
