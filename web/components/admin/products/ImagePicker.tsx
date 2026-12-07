"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { Check, ImagePlus, LoaderCircle, X } from "lucide-react";

import { MEDIA_RULES, type MediaItem } from "@itqaan/shared";

import { uploadMediaAction } from "@/app/admin/(dashboard)/media/actions";
import { cn } from "@/lib/utils";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

/**
 * A dialog to choose a content image from the media library, or upload a new
 * one. Images already chosen elsewhere in the form are marked and can't be
 * picked twice.
 */
export default function ImagePicker({
  open,
  onClose,
  title,
  library,
  onUploaded,
  onPick,
  selectedIds,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  library: MediaItem[];
  onUploaded: (item: MediaItem) => void;
  onPick: (item: MediaItem) => void;
  selectedIds: string[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, startUpload] = useTransition();
  const [query, setQuery] = useState("");

  // Open/close the native dialog to match the `open` prop.
  const setDialog = (node: HTMLDialogElement | null) => {
    dialogRef.current = node;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  };

  function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!ACCEPT.split(",").includes(file.type) || file.size > MEDIA_RULES.CONTENT.maxBytes) {
      setError(`Use ${MEDIA_RULES.CONTENT.label}.`);
      return;
    }
    startUpload(async () => {
      const form = new FormData();
      form.set("file", file);
      form.set("purpose", "CONTENT");
      const result = await uploadMediaAction(form);
      if (!result.ok) return setError(result.error);
      onUploaded(result.data);
      onPick(result.data);
    });
  }

  const shown = query ? library.filter((m) => `${m.originalName} ${m.altText}`.toLowerCase().includes(query.toLowerCase())) : library;

  return (
    <dialog
      ref={setDialog}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[min(48rem,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-[1.5rem] bg-card p-0 text-foreground shadow-2xl ring-1 ring-border backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-card px-5 py-4">
        <h3 className="font-semibold">{title}</h3>
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-9 items-center justify-center rounded-xl transition hover:bg-muted">
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="p-5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border px-4 py-5 text-sm font-medium transition hover:border-primary hover:bg-primary/5 disabled:opacity-60"
        >
          {uploading ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <ImagePlus aria-hidden className="size-5 text-primary" />}
          {uploading ? "Uploading…" : "Upload a new image"}
          <span className="text-xs font-normal text-muted-foreground">({MEDIA_RULES.CONTENT.label})</span>
        </button>
        <input ref={fileRef} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => (upload(e.target.files?.[0]), (e.target.value = ""))} />
        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-destructive">
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">From the media library</p>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search images"
            aria-label="Search images"
            className="h-9 w-48 rounded-xl bg-background px-3 text-sm ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring"
          />
        </div>
        {shown.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No images found.</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shown.map((m) => {
              const taken = selectedIds.includes(m.id);
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    disabled={taken}
                    onClick={() => onPick(m)}
                    className={cn(
                      "relative block w-full overflow-hidden rounded-xl bg-muted text-left ring-1 ring-border transition hover:ring-primary/50 focus-visible:outline-2 focus-visible:outline-ring",
                      taken && "opacity-50"
                    )}
                  >
                    <span className="relative block aspect-[4/3]">
                      <Image src={m.url} alt={m.altText} fill unoptimized sizes="12rem" className="object-cover" />
                    </span>
                    <span className="block truncate px-2 py-1.5 text-xs">{m.originalName}</span>
                    {taken && (
                      <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check aria-hidden className="size-3.5" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </dialog>
  );
}
