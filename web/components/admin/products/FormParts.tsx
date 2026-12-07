"use client";

import { useId } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-xl bg-background px-3 text-sm ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[invalid=true]:ring-destructive";

/** A titled card that groups related fields. */
export function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
      <h2 id={`${id}-heading`} className="font-semibold">
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  error?: string;
  hint?: string;
  placeholder?: string;
  className?: string;
  mono?: boolean;
};

/** Text input with a label, character counter and error message. */
export function TextField({ label, value, onChange, max, error, hint, placeholder, className, mono }: FieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <span className={cn("text-xs tabular-nums text-muted-foreground", value.length > max && "text-destructive")}>
          {value.length}/{max}
        </span>
      </div>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={cn(inputClass, "mt-1.5 h-10", mono && "font-mono")}
      />
      {(error || hint) && (
        <p id={`${id}-msg`} className={cn("mt-1 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function TextArea({ label, value, onChange, max, error, hint, placeholder, className, rows = 3 }: FieldProps & { rows?: number }) {
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <span className={cn("text-xs tabular-nums text-muted-foreground", value.length > max && "text-destructive")}>
          {value.length}/{max}
        </span>
      </div>
      <textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={cn(inputClass, "mt-1.5 resize-y py-2.5")}
      />
      {(error || hint) && (
        <p id={`${id}-msg`} className={cn("mt-1 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

/**
 * An ordered list of items (benefits, features, steps, FAQs…) with add,
 * remove and move up/down. `render` draws one item's fields.
 */
export function ListEditor<T>({
  items,
  onChange,
  create,
  render,
  itemLabel,
  max,
  error,
  hideAdd = false,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
  itemLabel: string;
  max: number;
  error?: string;
  /** For lists filled another way (e.g. screenshots from the image picker). */
  hideAdd?: boolean;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onChange(next);
  };
  const iconButton = "flex size-8 items-center justify-center rounded-lg transition hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">None yet.</p>}
      <ol className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="rounded-xl bg-muted/40 p-4 ring-1 ring-border">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {itemLabel} {i + 1}
              </span>
              <span className="flex gap-0.5">
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move ${itemLabel.toLowerCase()} ${i + 1} up`} className={iconButton}>
                  <ArrowUp aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === items.length - 1}
                  aria-label={`Move ${itemLabel.toLowerCase()} ${i + 1} down`}
                  className={iconButton}
                >
                  <ArrowDown aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((_, j) => j !== i))}
                  aria-label={`Remove ${itemLabel.toLowerCase()} ${i + 1}`}
                  className={cn(iconButton, "text-destructive hover:bg-destructive/10")}
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </span>
            </div>
            <div className="space-y-3">{render(item, (patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it))), i)}</div>
          </li>
        ))}
      </ol>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {!hideAdd && (
      <button
        type="button"
        onClick={() => onChange([...items, create()])}
        disabled={items.length >= max}
        className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium ring-1 ring-border transition hover:bg-muted disabled:opacity-50"
      >
        <Plus aria-hidden className="size-4" />
        Add {itemLabel.toLowerCase()}
      </button>
      )}
    </div>
  );
}
