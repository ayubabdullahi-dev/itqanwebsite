"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";

import { slugify, type ProductCategory } from "@itqaan/shared";

import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/(dashboard)/products/actions";
import { cn } from "@/lib/utils";

type Draft = { name: string; slug: string; sortOrder: number; slugTouched: boolean };

const empty = (sortOrder: number): Draft => ({ name: "", slug: "", sortOrder, slugTouched: false });
const inputClass =
  "h-10 w-full rounded-xl bg-background px-3 text-sm ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring";

/** Add, rename, reorder and delete product categories. */
export default function CategoryManager({ initial, canDelete }: { initial: ProductCategory[]; canDelete: boolean }) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<string | "new" | null>(initial.length === 0 ? "new" : null);
  const [draft, setDraft] = useState<Draft>(empty(initial.length));
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  function startEdit(c: ProductCategory | null) {
    setError(null);
    setConfirmDelete(null);
    setEditing(c ? c.id : "new");
    setDraft(c ? { name: c.name, slug: c.slug, sortOrder: c.sortOrder, slugTouched: true } : empty(items.length));
  }

  function save() {
    const id = editing === "new" ? null : editing;
    startTransition(async () => {
      const result = await saveCategoryAction(id, { name: draft.name, slug: draft.slug, sortOrder: draft.sortOrder });
      if (!result.ok) {
        setError(result.fields?.[0] ? `${result.fields[0].path === "slug" ? "Web address" : "Name"}: ${result.fields[0].message}` : result.error);
        return;
      }
      setItems((all) => (id ? all.map((c) => (c.id === id ? result.data : c)) : [...all, result.data]));
      setEditing(null);
      setError(null);
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteCategoryAction(id);
      if (!result.ok) {
        setError(result.error);
        setConfirmDelete(null);
        return;
      }
      setItems((all) => all.filter((c) => c.id !== id));
      setConfirmDelete(null);
    });
  }

  const form = (
    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_6rem_auto] sm:items-end">
      <label className="grid gap-1 text-xs font-medium text-muted-foreground">
        Name
        <input
          autoFocus
          value={draft.name}
          onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value, slug: d.slugTouched ? d.slug : slugify(e.target.value) }))}
          placeholder="e.g. Education"
          maxLength={60}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-xs font-medium text-muted-foreground">
        Web address (slug)
        <input
          value={draft.slug}
          onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value, slugTouched: true }))}
          placeholder="education"
          maxLength={80}
          className={cn(inputClass, "font-mono")}
        />
      </label>
      <label className="grid gap-1 text-xs font-medium text-muted-foreground">
        Order
        <input
          type="number"
          min={0}
          value={draft.sortOrder}
          onChange={(e) => setDraft((d) => ({ ...d, sortOrder: Number(e.target.value) || 0 }))}
          className={inputClass}
        />
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={save}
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
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-mono">{c.slug}</span> · {c.productCount} {c.productCount === 1 ? "product" : "products"} · order {c.sortOrder}
                  </p>
                </div>
                {confirmDelete === c.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Delete “{c.name}”?</span>
                    <button
                      type="button"
                      onClick={() => remove(c.id)}
                      disabled={pending}
                      className="h-9 rounded-xl bg-destructive px-3 text-sm font-semibold text-destructive-foreground disabled:opacity-60"
                    >
                      Yes, delete
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(null)} className="h-9 rounded-xl px-3 text-sm ring-1 ring-border hover:bg-muted">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      aria-label={`Edit ${c.name}`}
                      className="flex size-9 items-center justify-center rounded-xl transition hover:bg-muted"
                    >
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
