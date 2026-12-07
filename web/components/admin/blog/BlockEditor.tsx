"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, Heading2, Heading3, ImageIcon, List, ListOrdered, Pilcrow, Quote, Trash2, type LucideIcon } from "lucide-react";

import type { ArticleBlock, MediaItem } from "@itqaan/shared";

import type { FieldError } from "@/app/admin/(dashboard)/products/actions";
import { inputClass } from "@/components/admin/products/FormParts";
import { cn } from "@/lib/utils";

type BlockType = ArticleBlock["type"];

const TYPES: { type: BlockType; label: string; icon: LucideIcon }[] = [
  { type: "p", label: "Paragraph", icon: Pilcrow },
  { type: "h2", label: "Heading", icon: Heading2 },
  { type: "h3", label: "Subheading", icon: Heading3 },
  { type: "ul", label: "Bulleted list", icon: List },
  { type: "ol", label: "Numbered list", icon: ListOrdered },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "image", label: "Image", icon: ImageIcon },
];

const TEXT_MAX: Partial<Record<BlockType, number>> = { p: 3000, h2: 160, h3: 160, quote: 600 };

function blankBlock(type: BlockType): ArticleBlock {
  if (type === "ul" || type === "ol") return { type, items: [""] };
  if (type === "image") return { type, mediaId: "", caption: "" };
  return { type, text: "" };
}

/** Changes a block's type, keeping its words where possible. */
function convert(block: ArticleBlock, type: BlockType): ArticleBlock {
  const words = "text" in block ? block.text : "items" in block ? block.items.join("\n") : block.caption;
  if (type === "ul" || type === "ol") return { type, items: words ? words.split("\n") : [""] };
  if (type === "image") return { type, mediaId: block.type === "image" ? block.mediaId : "", caption: block.type === "image" ? block.caption : "" };
  return { type, text: type === "p" || type === "quote" ? words : words.replace(/\n+/g, " ") };
}

/**
 * The article as a list of simple blocks (paragraphs, headings, lists,
 * quotes, images), with move, change type and remove. No HTML, so posts
 * always match the website's design.
 */
export default function BlockEditor({
  blocks,
  onChange,
  errors,
  mediaById,
  onPickImage,
}: {
  blocks: ArticleBlock[];
  onChange: (blocks: ArticleBlock[]) => void;
  errors: FieldError[];
  mediaById: Map<string, MediaItem>;
  onPickImage: (index: number) => void;
}) {
  const update = (i: number, block: ArticleBlock) => onChange(blocks.map((b, j) => (j === i ? block : b)));
  const move = (from: number, to: number) => {
    const next = [...blocks];
    const [b] = next.splice(from, 1);
    next.splice(to, 0, b!);
    onChange(next);
  };
  const add = (type: BlockType) => {
    onChange([...blocks, blankBlock(type)]);
    if (type === "image") onPickImage(blocks.length);
  };
  const errorFor = (i: number) => errors.find((e) => e.path === `body.${i}` || e.path.startsWith(`body.${i}.`))?.message;
  const iconButton = "flex size-8 items-center justify-center rounded-lg transition hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="space-y-3">
      {blocks.length === 0 && <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">The article is empty. Add a block below.</p>}
      <ol className="space-y-3">
        {blocks.map((block, i) => {
          const meta = TYPES.find((t) => t.type === block.type)!;
          const error = errorFor(i);
          const label = `${meta.label} (block ${i + 1})`;
          return (
            <li key={i} className={cn("rounded-xl bg-muted/40 p-3 ring-1", error ? "ring-destructive" : "ring-border")}>
              <div className="mb-2 flex items-center gap-2">
                <meta.icon aria-hidden className="size-4 text-muted-foreground" />
                <select
                  value={block.type}
                  onChange={(e) => update(i, convert(block, e.target.value as BlockType))}
                  aria-label={`Type of block ${i + 1}`}
                  className="h-8 rounded-lg bg-background px-2 text-xs font-medium ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {TYPES.map((t) => (
                    <option key={t.type} value={t.type}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <span className="ml-auto flex gap-0.5">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move block ${i + 1} up`} className={iconButton}>
                    <ArrowUp aria-hidden className="size-4" />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === blocks.length - 1} aria-label={`Move block ${i + 1} down`} className={iconButton}>
                    <ArrowDown aria-hidden className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(blocks.filter((_, j) => j !== i))}
                    aria-label={`Remove block ${i + 1}`}
                    className={cn(iconButton, "text-destructive hover:bg-destructive/10")}
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </span>
              </div>

              {block.type === "ul" || block.type === "ol" ? (
                <>
                  <textarea
                    value={block.items.join("\n")}
                    onChange={(e) => update(i, { ...block, items: e.target.value.split("\n") })}
                    rows={Math.max(3, block.items.length + 1)}
                    aria-label={label}
                    placeholder="One item per line"
                    className={cn(inputClass, "resize-y py-2")}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">One item per line.</p>
                </>
              ) : block.type === "image" ? (
                <div className="flex flex-wrap items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onPickImage(i)}
                    className="relative flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-xs font-medium text-muted-foreground ring-1 ring-border hover:ring-primary/50"
                  >
                    {mediaById.get(block.mediaId) ? (
                      <Image src={mediaById.get(block.mediaId)!.url} alt="" fill unoptimized sizes="9rem" className="object-cover" />
                    ) : (
                      "Choose image"
                    )}
                    <span className="sr-only">Choose image for block {i + 1}</span>
                  </button>
                  <input
                    value={block.caption}
                    onChange={(e) => update(i, { ...block, caption: e.target.value })}
                    maxLength={200}
                    aria-label={`Caption for image block ${i + 1}`}
                    placeholder="Caption (optional)"
                    className={cn(inputClass, "h-9 min-w-48 flex-1")}
                  />
                </div>
              ) : block.type === "h2" || block.type === "h3" ? (
                <input
                  value={block.text}
                  onChange={(e) => update(i, { ...block, text: e.target.value })}
                  maxLength={TEXT_MAX[block.type]}
                  aria-label={label}
                  placeholder={block.type === "h2" ? "Heading" : "Subheading"}
                  className={cn(inputClass, "h-10 font-semibold", block.type === "h2" ? "text-base" : "text-sm")}
                />
              ) : (
                <textarea
                  value={block.text}
                  onChange={(e) => update(i, { ...block, text: e.target.value })}
                  maxLength={TEXT_MAX[block.type]}
                  rows={block.type === "p" ? 4 : 2}
                  aria-label={label}
                  placeholder={block.type === "quote" ? "Quote" : "Write a paragraph…"}
                  className={cn(inputClass, "resize-y py-2", block.type === "quote" && "italic")}
                />
              )}
              {error && <p className="mt-1 text-xs text-destructive">{error === "Invalid id" ? "Choose an image" : error}</p>}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Add:</span>
        {TYPES.map((t) => (
          <button
            key={t.type}
            type="button"
            onClick={() => add(t.type)}
            disabled={blocks.length >= 200}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium ring-1 ring-border transition hover:bg-muted disabled:opacity-50"
          >
            <t.icon aria-hidden className="size-3.5" />
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
