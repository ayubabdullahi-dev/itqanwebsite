"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";

import { ACCENT_TOKENS, HEX_COLOR_PATTERN, slugify } from "@itqaan/shared";

import type { ActionResult } from "@/app/admin/(dashboard)/products/actions";
import { accentColors } from "@/lib/product-accent";
import { cn } from "@/lib/utils";

export type CategoryRow = { id: string; name: string; slug: string; sortOrder: number; count: number; color?: string };
type CategoryValues = { name: string; slug: string; sortOrder: number; color?: string };

type Draft = CategoryValues & { slugTouched: boolean };

const inputClass =
  "h-10 w-full rounded-xl bg-background px-3 text-sm ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring";

/**
 * Add, rename, reorder and delete categories (products or blog). With
 * `withColor`, each category also has a colour: a brand colour or a custom one.
 */
export default function CategoryManager({
  initial,
  canDelete,
  save,
  remove,
  noun,
  placeholder,
  withColor = false,
}: {
  initial: CategoryRow[];
  canDelete: boolean;
  save: (id: string | null, values: CategoryValues) => Promise<ActionResult<CategoryRow>>;
  remove: (id: string) => Promise<ActionResult>;
  /** What the categories hold, e.g. ["product", "products"]. */
  noun: [string, string];
  placeholder: string;
  withColor?: boolean;
}) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<string | "new" | null>(initial.length === 0 ? "new" : null);
  const empty = (sortOrder: number): Draft => ({ name: "", slug: "", sortOrder, slugTouched: false, ...(withColor ? { color: "primary" } : {}) });
  const [draft, setDraft] = useState<Draft>(empty(initial.length));
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  function startEdit(c: CategoryRow | null) {
    setError(null);
    setConfirmDelete(null);
    setEditing(c ? c.id : "new");
    setDraft(c ? { name: c.name, slug: c.slug, sortOrder: c.sortOrder, color: c.color, slugTouched: true } : empty(items.length));
  }

  function submit() {
    const id = editing === "new" ? null : editing;
    const values: CategoryValues = { name: draft.name, slug: draft.slug, sortOrder: draft.sortOrder, ...(withColor ? { color: draft.color } : {}) };
    startTransition(async () => {
      const result = await save(id, values);
      if (!result.ok) {
        const field = result.fields?.[0];
        setError(field ? `${{ slug: "Web address", color: "Colour" }[field.path] ?? "Name"}: ${field.message}` : result.error);
        return;
      }
      setItems((all) => (id ? all.map((c) => (c.id === id ? result.data : c)) : [...all, result.data]));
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
      setItems((all) => all.filter((c) => c.id !== id));
      setConfirmDelete(null);
    });
  }

  const isToken = (ACCENT_TOKENS as readonly string[]).includes(draft.color ?? "");
  const form = (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_6rem] sm:items-end">
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">
          Name
          <input
            autoFocus
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value, slug: d.slugTouched ? d.slug : slugify(e.target.value) }))}
            placeholder={placeholder}
            maxLength={60}
            className={inputClass}
          />
        </label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">
          Web address (slug)
          <input value={draft.slug} onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value, slugTouched: true }))} maxLength={80} className={cn(inputClass, "font-mono")} />
        </label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">
          Order
          <input type="number" min={0} value={draft.sortOrder} onChange={(e) => setDraft((d) => ({ ...d, sortOrder: Number(e.target.value) || 0 }))} className={inputClass} />
        </label>
      </div>
      {withColor && (
        <fieldset>
          <legend className="text-xs font-medium text-muted-foreground">Colour</legend>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {ACCENT_TOKENS.map((token) => (
              <button
                key={token}
                type="button"
                aria-pressed={draft.color === token}
                onClick={() => setDraft((d) => ({ ...d, color: token }))}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm capitalize ring-1 transition",
                  draft.color === token ? "ring-2 ring-primary" : "ring-border hover:bg-muted"
                )}
              >
                <span className="size-4 rounded" style={{ backgroundColor: `var(--${token})` }} />
                {token}
              </button>
            ))}
            <span className={cn("inline-flex h-9 items-center gap-2 rounded-xl px-2 ring-1", !isToken ? "ring-2 ring-primary" : "ring-border")}>
              <input
                type="color"
                aria-label="Custom colour"
                value={!isToken && HEX_COLOR_PATTERN.test(draft.color ?? "") ? draft.color!.toLowerCase() : "#0171e3"}
                onChange={(e) => setDraft((d) => ({ ...d, color: e.target.value.toUpperCase() }))}
                className="h-6 w-8 cursor-pointer rounded bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-0"
              />
              <span className="pr-1 font-mono text-xs">{isToken ? "Custom" : draft.color}</span>
            </span>
            {draft.color && <Pill name={draft.name || "Preview"} color={draft.color} />}
          </div>
        </fieldset>
      )}
      <div className="flex gap-2">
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
        {sorted.length === 0 && editing !== "new" && <li className="px-5 py-8 text-center text-muted-foreground">No categories yet.</li>}
        {sorted.map((c) => (
          <li key={c.id} className="px-5 py-4">
            {editing === c.id ? (
              form
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-medium">
                    {c.color ? <Pill name={c.name} color={c.color} /> : c.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <span className="font-mono">{c.slug}</span> · {c.count} {c.count === 1 ? noun[0] : noun[1]} · order {c.sortOrder}
                  </p>
                </div>
                {confirmDelete === c.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Delete “{c.name}”?</span>
                    <button type="button" onClick={() => del(c.id)} disabled={pending} className="h-9 rounded-xl bg-destructive px-3 text-sm font-semibold text-destructive-foreground disabled:opacity-60">
                      Yes, delete
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(null)} className="h-9 rounded-xl px-3 text-sm ring-1 ring-border hover:bg-muted">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1">
                    <button type="button" onClick={() => startEdit(c)} aria-label={`Edit ${c.name}`} className="flex size-9 items-center justify-center rounded-xl transition hover:bg-muted">
                      <Pencil aria-hidden className="size-4" />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => (setConfirmDelete(c.id), setError(null))}
                        aria-label={`Delete ${c.name}`}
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
          Add category
        </button>
      )}
    </div>
  );
}

/** The category pill as it appears on the website. */
function Pill({ name, color }: { name: string; color: string }) {
  const c = accentColors(color);
  return (
    <span className="inline-flex rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide" style={{ backgroundColor: c.accent, color: c.accentForeground }}>
      {name}
    </span>
  );
}
