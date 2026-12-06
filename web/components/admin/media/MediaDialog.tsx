"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { Check, Copy, LoaderCircle, Trash2, X } from "lucide-react";

import type { MediaItem } from "@itqaan/shared";

import { deleteMediaAction, updateAltTextAction } from "@/app/admin/(dashboard)/media/actions";
import { cn } from "@/lib/utils";

import { dateTimeFormat, formatBytes } from "./format";

/**
 * Details of one image: large preview, file facts, alt text editor, copy
 * address, delete (with a confirm step). A native <dialog> gives focus
 * trapping, Escape to close and screen-reader semantics for free.
 */
export default function MediaDialog({
  item,
  onClose,
  onUpdated,
  onDeleted,
}: {
  item: MediaItem;
  onClose: () => void;
  onUpdated: (item: MediaItem) => void;
  onDeleted: (id: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [altText, setAltText] = useState(item.altText);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const save = () =>
    startTransition(async () => {
      const result = await updateAltTextAction(item.id, altText);
      if (result.ok) {
        onUpdated(result.data);
        setMessage({ kind: "ok", text: "Alt text saved." });
      } else {
        setMessage({ kind: "error", text: result.error });
      }
    });

  const remove = () =>
    startTransition(async () => {
      const result = await deleteMediaAction(item.id);
      if (result.ok) onDeleted(item.id);
      else {
        setConfirmDelete(false);
        setMessage({ kind: "error", text: result.error });
      }
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setMessage({ kind: "error", text: "Couldn't copy. Select the address and copy it manually." });
    }
  };

  const facts: [string, string][] = [
    ["Dimensions", `${item.width} × ${item.height} px`],
    ["File size", formatBytes(item.sizeBytes)],
    ["Type", item.mimeType.replace("image/", "").toUpperCase()],
    ["Used for", item.purpose === "LOGO" ? "Logo" : "Content image"],
    ["Uploaded", `${dateTimeFormat.format(new Date(item.createdAt))}${item.uploadedBy ? ` by ${item.uploadedBy.name}` : ""}`],
  ];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="media-dialog-title"
      className="m-auto w-[min(56rem,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-[1.5rem] bg-card p-0 text-foreground shadow-2xl ring-1 ring-border backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <h2 id="media-dialog-title" className="truncate font-semibold">
          {item.originalName}
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[1.2fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
          <Image
            src={item.url}
            alt={item.altText}
            fill
            unoptimized
            placeholder="blur"
            blurDataURL={item.blurDataUrl}
            sizes="(min-width: 768px) 30rem, 90vw"
            className="object-contain p-3"
          />
        </div>

        <div className="space-y-5">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <label className="grid gap-1.5 text-sm font-medium">
            Alt text
            <textarea
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Describe what the image shows, e.g. “Clinic staff checking a patient record on a tablet”"
              className="resize-y rounded-xl bg-background p-3 text-sm font-normal ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
            />
            <span className="text-xs font-normal text-muted-foreground">Read aloud by screen readers and used by search engines. Leave empty only for decorative images.</span>
          </label>

          {message && (
            <p role={message.kind === "error" ? "alert" : "status"} className={cn("text-sm font-medium", message.kind === "error" ? "text-destructive" : "text-success")}>
              {message.text}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={save}
              disabled={pending || altText.trim() === item.altText}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
            >
              {pending && !confirmDelete && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              Save alt text
            </button>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 ring-border transition hover:bg-muted"
            >
              {copied ? <Check aria-hidden className="size-4 text-success" /> : <Copy aria-hidden className="size-4" />}
              {copied ? "Copied" : "Copy address"}
            </button>
          </div>

          <div className="border-t border-border pt-4">
            {confirmDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm">Delete this image permanently?</span>
                <button
                  type="button"
                  onClick={remove}
                  disabled={pending}
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-destructive px-3 text-sm font-semibold text-destructive-foreground disabled:opacity-60"
                >
                  {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
                  Yes, delete
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="h-9 rounded-xl px-3 text-sm ring-1 ring-border hover:bg-muted">
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-destructive ring-1 ring-destructive/30 transition hover:bg-destructive/10"
              >
                <Trash2 aria-hidden className="size-4" />
                Delete image
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
