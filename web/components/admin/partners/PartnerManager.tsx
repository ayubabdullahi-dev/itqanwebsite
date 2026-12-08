"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { Eye, EyeOff, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";

import { type MediaItem, type Partner, type PartnerInput } from "@itqaan/shared";

import type { ActionResult } from "@/app/admin/(dashboard)/partners/actions";
import ImagePicker from "@/components/admin/products/ImagePicker";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-xl bg-background px-3 text-sm ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring";

type Draft = PartnerInput & { logo: Partner["logo"] };

function emptyDraft(sortOrder: number): Draft {
  return { name: "", tagline: "", websiteUrl: null, logoId: null, logo: null, row: 1, sortOrder, isPublished: true };
}

function toDraft(partner: Partner): Draft {
  return {
    name: partner.name,
    tagline: partner.tagline,
    websiteUrl: partner.websiteUrl,
    logoId: partner.logo?.mediaId ?? null,
    logo: partner.logo,
    row: partner.row,
    sortOrder: partner.sortOrder,
    isPublished: partner.isPublished,
  };
}

export default function PartnerManager({
  initial,
  library,
  canDelete,
  save,
  remove,
}: {
  initial: Partner[];
  library: MediaItem[];
  canDelete: boolean;
  save: (id: string | null, values: PartnerInput) => Promise<ActionResult<Partner>>;
  remove: (id: string) => Promise<ActionResult>;
}) {
  const [items, setItems] = useState(initial);
  const [libraryItems, setLibraryItems] = useState(library);
  const [editing, setEditing] = useState<string | "new" | null>(initial.length === 0 ? "new" : null);
  const [draft, setDraft] = useState<Draft>(emptyDraft(initial.length));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const sorted = useMemo(
    () => [...items].sort((a, b) => a.row - b.row || a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    [items]
  );

  function startEdit(partner: Partner | null) {
    setError(null);
    setConfirmDelete(null);
    setEditing(partner ? partner.id : "new");
    setDraft(partner ? toDraft(partner) : emptyDraft(items.length));
  }

  function pickMedia(item: MediaItem) {
    setDraft((d) => ({
      ...d,
      logoId: item.id,
      logo: { mediaId: item.id, url: item.url, width: item.width, height: item.height, altText: item.altText, blurDataUrl: item.blurDataUrl },
    }));
    setPickerOpen(false);
  }

  function submit() {
    const id = editing === "new" ? null : editing;
    const input: PartnerInput = {
      name: draft.name,
      tagline: draft.tagline,
      websiteUrl: draft.websiteUrl,
      logoId: draft.logoId,
      row: draft.row,
      sortOrder: draft.sortOrder,
      isPublished: draft.isPublished,
    };
    startTransition(async () => {
      const result = await save(id, input);
      if (!result.ok) {
        const field = result.fields?.[0];
        setError(field ? `${field.path}: ${field.message}` : result.error);
        return;
      }
      setItems((all) => (id ? all.map((p) => (p.id === id ? result.data : p)) : [...all, result.data]));
      setEditing(null);
      setError(null);
    });
  }

  function del(id: string) {
    startTransition(async () => {
      const result = await remove(id);
      if (!result.ok) {
        setError(result.error);
        setConfirmDelete(null);
        return;
      }
      setItems((all) => all.filter((p) => p.id !== id));
      setConfirmDelete(null);
    });
  }

  const form = (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          Name
          <input autoFocus value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} maxLength={80} placeholder="e.g. Cloud Systems" className={inputClass} />
        </label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          Tagline <span className="font-normal">(optional)</span>
          <input value={draft.tagline} onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))} maxLength={120} placeholder="e.g. Infrastructure & hosting" className={inputClass} />
        </label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          Website <span className="font-normal">(optional link when visitors click the card)</span>
          <input
            value={draft.websiteUrl ?? ""}
            onChange={(e) => setDraft((d) => ({ ...d, websiteUrl: e.target.value || null }))}
            placeholder="https://example.com"
            className={inputClass}
          />
        </label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">
          Marquee row
          <select value={draft.row} onChange={(e) => setDraft((d) => ({ ...d, row: Number(e.target.value) === 2 ? 2 : 1 }))} className={inputClass}>
            <option value={1}>Top row</option>
            <option value={2}>Bottom row</option>
          </select>
        </label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">
          Order in row
          <input type="number" min={0} value={draft.sortOrder} onChange={(e) => setDraft((d) => ({ ...d, sortOrder: Number(e.target.value) || 0 }))} className={inputClass} />
        </label>
      </div>

      <PartnerLogoField
        draft={draft}
        onOpenPicker={() => setPickerOpen(true)}
        onClear={() => setDraft((d) => ({ ...d, logoId: null, logo: null }))}
        onTogglePublished={() => setDraft((d) => ({ ...d, isPublished: !d.isPublished }))}
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={pending || !draft.name.trim()}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
        >
          {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          Save
        </button>
        <button type="button" onClick={() => (setEditing(null), setError(null))} className="h-10 rounded-xl px-3 text-sm ring-1 ring-border hover:bg-muted">
          Cancel
        </button>
      </div>

      <ImagePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Choose partner logo"
        library={libraryItems}
        selectedIds={[]}
        onUploaded={(item) => setLibraryItems((all) => [item, ...all])}
        onPick={pickMedia}
      />
    </div>
  );

  return (
    <div className="mt-6 space-y-4">
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-border">
        {sorted.length === 0 && editing !== "new" && <li className="px-5 py-8 text-center text-muted-foreground">No partners yet. Add one to show logos on the homepage.</li>}
        {sorted.map((partner) => (
          <li key={partner.id} className="px-5 py-4">
            {editing === partner.id ? (
              form
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-14 w-28 shrink-0 items-center justify-center rounded-xl bg-surface-subtle ring-1 ring-border">
                  {partner.logo ? (
                    <Image src={partner.logo.url} alt="" width={partner.logo.width} height={partner.logo.height} unoptimized className="max-h-10 max-w-[6.5rem] object-contain" />
                  ) : (
                    <span className="px-2 text-center text-xs text-muted-foreground">No logo</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {partner.name}
                    {!partner.isPublished && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground">
                        <EyeOff aria-hidden className="size-3" />
                        Hidden
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {partner.tagline || "No tagline"} · row {partner.row} · order {partner.sortOrder}
                  </p>
                </div>
                {confirmDelete === partner.id ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm">Delete “{partner.name}”?</span>
                    <button type="button" onClick={() => del(partner.id)} disabled={pending} className="h-9 rounded-xl bg-destructive px-3 text-sm font-semibold text-destructive-foreground disabled:opacity-60">
                      Yes, delete
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(null)} className="h-9 rounded-xl px-3 text-sm ring-1 ring-border hover:bg-muted">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1">
                    <button type="button" onClick={() => startEdit(partner)} aria-label={`Edit ${partner.name}`} className="flex size-9 items-center justify-center rounded-xl transition hover:bg-muted">
                      <Pencil aria-hidden className="size-4" />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => (setConfirmDelete(partner.id), setError(null))}
                        aria-label={`Delete ${partner.name}`}
                        className="flex size-9 items-center justify-center rounded-xl text-destructive transition hover:bg-destructive/10"
                      >
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
        {editing === "new" && <li className="px-5 py-4">{form}</li>}
      </ul>
      {editing === null && (
        <button
          type="button"
          onClick={() => startEdit(null)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:bg-primary hover:text-primary-foreground"
        >
          <Plus aria-hidden className="size-4" />
          Add partner
        </button>
      )}
    </div>
  );
}

function PartnerLogoField({
  draft,
  onOpenPicker,
  onClear,
  onTogglePublished,
}: {
  draft: Draft;
  onOpenPicker: () => void;
  onClear: () => void;
  onTogglePublished: () => void;
}) {
  return (
    <div className="rounded-2xl bg-muted/40 p-4 ring-1 ring-border">
      <p className="text-sm font-semibold">Logo</p>
      <p className="mt-0.5 text-xs text-muted-foreground">PNG or WebP from the media library (stored in Supabase in production).</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-20 flex-1 items-center justify-center rounded-xl bg-background ring-1 ring-border">
          {draft.logo ? (
            <Image src={draft.logo.url} alt="" width={draft.logo.width} height={draft.logo.height} unoptimized className="max-h-14 max-w-full object-contain px-4" />
          ) : (
            <span className="text-sm text-muted-foreground">No logo — name shows as text on the site</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onOpenPicker} className="h-9 rounded-xl px-3 text-sm font-medium ring-1 ring-border transition hover:bg-muted">
            {draft.logo ? "Change logo" : "Choose logo"}
          </button>
          {draft.logo && (
            <button type="button" onClick={onClear} className="h-9 rounded-xl px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted">
              Remove
            </button>
          )}
          <button
            type="button"
            onClick={onTogglePublished}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium ring-1 ring-border transition hover:bg-muted",
              draft.isPublished && "ring-primary/40"
            )}
          >
            {draft.isPublished ? <Eye aria-hidden className="size-4" /> : <EyeOff aria-hidden className="size-4" />}
            {draft.isPublished ? "Shown on site" : "Hidden from site"}
          </button>
        </div>
      </div>
    </div>
  );
}