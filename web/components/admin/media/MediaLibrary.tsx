"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CircleAlert, CircleCheck, ImagePlus, LoaderCircle, Search, TriangleAlert } from "lucide-react";

import { MEDIA_RULES, type MediaItem, type MediaListResponse, type MediaPurposeValue } from "@itqaan/shared";

import { uploadMediaAction } from "@/app/admin/(dashboard)/media/actions";
import { cn } from "@/lib/utils";

import MediaDialog from "./MediaDialog";
import { formatBytes } from "./format";

type UploadStatus = { id: string; name: string; state: "waiting" | "uploading" | "done" | "error"; message?: string };

const ACCEPT: Record<MediaPurposeValue, string> = {
  CONTENT: "image/jpeg,image/png,image/webp,image/avif",
  LOGO: "image/png,image/webp",
};

/**
 * The media library screen: drag-and-drop uploads with per-file progress,
 * search and filters, an image grid, and a details dialog. Uploads go through
 * a Server Action to the API, which validates and re-encodes every file.
 */
export default function MediaLibrary({
  initial,
  canUploadLogos,
  search,
  purpose,
}: {
  initial: MediaListResponse;
  canUploadLogos: boolean;
  search: string;
  purpose: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<MediaItem[]>(initial.items);
  const [total, setTotal] = useState(initial.total);
  const [uploads, setUploads] = useState<UploadStatus[]>([]);
  const [uploadPurpose, setUploadPurpose] = useState<MediaPurposeValue>("CONTENT");
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [busy, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const rules = MEDIA_RULES[uploadPurpose];

  function uploadFiles(files: File[]) {
    if (files.length === 0) return;
    const queue = files.map((file) => ({ file, id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}` }));
    setUploads((current) => [...queue.map(({ file, id }) => ({ id, name: file.name, state: "waiting" as const })), ...current].slice(0, 12));

    startTransition(async () => {
      for (const { file, id } of queue) {
        const update = (patch: Partial<UploadStatus>) => setUploads((current) => current.map((u) => (u.id === id ? { ...u, ...patch } : u)));
        // Quick checks for instant feedback; the server checks everything again.
        if (file.size > rules.maxBytes) {
          update({ state: "error", message: `Too large (${formatBytes(file.size)}). Allowed: ${rules.label}.` });
          continue;
        }
        if (!ACCEPT[uploadPurpose].split(",").includes(file.type)) {
          update({ state: "error", message: `Not an accepted image. Allowed: ${rules.label}.` });
          continue;
        }
        update({ state: "uploading" });
        const form = new FormData();
        form.set("file", file);
        form.set("purpose", uploadPurpose);
        const result = await uploadMediaAction(form);
        if (result.ok) {
          update({ state: "done" });
          setItems((current) => [result.data, ...current]);
          setTotal((n) => n + 1);
        } else {
          update({ state: "error", message: result.error });
        }
      }
      router.refresh();
    });
  }

  return (
    <div className="mt-6 space-y-6">
      {/* Upload area */}
      <section aria-labelledby="upload-heading" className="rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="upload-heading" className="font-semibold">
            Upload images
          </h2>
          {canUploadLogos && (
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              Type
              <select
                value={uploadPurpose}
                onChange={(e) => setUploadPurpose(e.target.value as MediaPurposeValue)}
                className="h-9 rounded-lg bg-background px-2 text-sm text-foreground ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring"
              >
                <option value="CONTENT">Content image</option>
                <option value="LOGO">Logo</option>
              </select>
            </label>
          )}
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            uploadFiles([...e.dataTransfer.files]);
          }}
          className={cn(
            "mt-4 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition",
            dragging ? "border-primary bg-primary/5" : "border-border"
          )}
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ImagePlus aria-hidden className="size-6" />
          </span>
          <p className="text-sm">
            <span className="font-medium">Drag images here</span>
            <span className="text-muted-foreground"> or </span>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              choose files
            </button>
          </p>
          <p className="text-xs text-muted-foreground">
            {rules.label}. Location and camera details are removed automatically.
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT[uploadPurpose]}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              uploadFiles([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </div>

        {uploads.length > 0 && (
          <ul aria-live="polite" className="mt-4 space-y-1.5 text-sm">
            {uploads.map((u) => (
              <li key={u.id} className="flex items-start gap-2">
                {u.state === "done" ? (
                  <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
                ) : u.state === "error" ? (
                  <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
                ) : (
                  <LoaderCircle aria-hidden className={cn("mt-0.5 size-4 shrink-0 text-muted-foreground", u.state === "uploading" && "animate-spin")} />
                )}
                <span className="min-w-0">
                  <span className="font-medium">{u.name}</span>{" "}
                  <span className={cn("text-muted-foreground", u.state === "error" && "text-destructive")}>
                    {u.state === "waiting" ? "Waiting…" : u.state === "uploading" ? "Uploading…" : u.state === "done" ? "Uploaded" : u.message}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Filters */}
      <form method="get" action="/admin/media" className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Search by file name or alt text</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            defaultValue={search}
            placeholder="Search by file name or alt text"
            className="h-10 w-full rounded-xl bg-card pl-9 pr-3 text-sm ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
        <select
          name="purpose"
          defaultValue={purpose}
          aria-label="Filter by type"
          className="h-10 rounded-xl bg-card px-3 text-sm ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring"
        >
          <option value="">All images</option>
          <option value="CONTENT">Content images</option>
          <option value="LOGO">Logos</option>
        </select>
        <button type="submit" className="h-10 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:bg-primary hover:text-primary-foreground">
          Apply
        </button>
        <p className="ml-auto text-sm text-muted-foreground">
          {total} {total === 1 ? "image" : "images"}
          {busy && " · updating…"}
        </p>
      </form>

      {/* Grid */}
      {items.length === 0 ? (
        <p className="rounded-2xl bg-card px-6 py-12 text-center text-muted-foreground ring-1 ring-border">
          {search || purpose ? "No images match these filters." : "No images yet. Upload the first one above."}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="group/media block w-full overflow-hidden rounded-2xl bg-card text-left ring-1 ring-border transition hover:ring-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="relative block aspect-square bg-muted">
                  <Image
                    src={item.url}
                    alt={item.altText}
                    fill
                    unoptimized
                    placeholder={item.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={item.blurDataUrl}
                    sizes="(min-width: 1280px) 16vw, (min-width: 640px) 33vw, 50vw"
                    className="object-contain p-2 transition-transform duration-300 group-hover/media:scale-[1.03]"
                  />
                  {item.purpose === "LOGO" && (
                    <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[0.65rem] font-semibold text-accent-foreground">Logo</span>
                  )}
                </span>
                <span className="block px-3 py-2.5">
                  <span className="block truncate text-sm font-medium">{item.originalName}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    {item.altText ? (
                      `${item.width}×${item.height} · ${formatBytes(item.sizeBytes)}`
                    ) : (
                      <>
                        <TriangleAlert aria-hidden className="size-3.5 text-warning" /> Missing alt text
                      </>
                    )}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <MediaDialog
          item={selected}
          onClose={() => setSelected(null)}
          onUpdated={(updated) => {
            setItems((current) => current.map((i) => (i.id === updated.id ? updated : i)));
            setSelected(updated);
          }}
          onDeleted={(id) => {
            setItems((current) => current.filter((i) => i.id !== id));
            setTotal((n) => n - 1);
            setSelected(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
