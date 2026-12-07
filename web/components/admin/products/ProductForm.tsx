"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, ImagePlus, LoaderCircle, Trash2, X } from "lucide-react";

import {
  ACCENT_TOKENS,
  HEX_COLOR_PATTERN,
  PRODUCT_ICON_NAMES,
  SNIPPET_KINDS,
  slugify,
  type MediaItem,
  type Product,
  type ProductCategory,
  type ProductData,
  type PublishStatus,
} from "@itqaan/shared";

import { deleteProductAction, saveProductAction, type FieldError } from "@/app/admin/(dashboard)/products/actions";
import { dateTimeFormat } from "@/components/admin/media/format";
import { accentColors } from "@/lib/product-accent";
import { ProductIcon } from "@/lib/product-icons";
import { cn } from "@/lib/utils";

import { ListEditor, Section, TextArea, TextField, inputClass } from "./FormParts";
import ImagePicker from "./ImagePicker";
import type { ServiceOption } from "./load-form-data";
import StatusBadge from "./StatusBadge";

type Form = ProductData;

const NEW_PRODUCT: Form = {
  name: "",
  slug: "",
  categoryId: null,
  status: "DRAFT",
  isSample: false,
  icon: "Package",
  accent: "primary",
  statusLabel: "",
  taglineLead: "",
  taglineRest: "",
  description: "",
  sectors: [],
  screen: { menu: ["Dashboard", "Records", "Reports"], stats: [{ label: "Users", value: "120" }] },
  benefits: [],
  features: [],
  steps: [],
  faqs: [],
  relatedServiceSlug: null,
  coverMediaId: null,
  screenshots: [],
  seoTitle: "",
  seoDescription: "",
  sortOrder: 0,
};

function fromProduct(p: Product): Form {
  return {
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    status: p.status,
    isSample: p.isSample,
    icon: p.icon,
    accent: p.accent,
    statusLabel: p.statusLabel,
    taglineLead: p.taglineLead,
    taglineRest: p.taglineRest,
    description: p.description,
    sectors: p.sectors,
    screen: p.screen,
    benefits: p.benefits,
    features: p.features,
    steps: p.steps,
    faqs: p.faqs,
    relatedServiceSlug: p.relatedServiceSlug,
    coverMediaId: p.cover?.mediaId ?? null,
    screenshots: p.screenshots.map((s) => ({ mediaId: s.mediaId, caption: s.caption })),
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    sortOrder: p.sortOrder,
  };
}

const SECTIONS = [
  ["basics", "Basics"],
  ["headline", "Headline"],
  ["screen", "App screen"],
  ["benefits", "Benefits"],
  ["features", "Features"],
  ["audience", "Who it's for"],
  ["steps", "How it works"],
  ["faqs", "FAQs"],
  ["images", "Images"],
  ["seo", "Search engines"],
] as const;

/** Readable names for error paths such as "features.0.title". */
function describePath(path: string): string {
  const [head, index, field] = path.split(".");
  const names: Record<string, string> = {
    name: "Name",
    slug: "Web address",
    categoryId: "Category",
    icon: "Icon",
    accent: "Colour",
    statusLabel: "Status label",
    taglineLead: "Headline",
    taglineRest: "Headline continuation",
    description: "Description",
    sectors: "Who it's for",
    screen: "App screen",
    benefits: "Benefit",
    features: "Feature",
    steps: "Step",
    faqs: "FAQ",
    screenshots: "Screenshot",
    coverMediaId: "Main image",
    seoTitle: "Search title",
    seoDescription: "Search description",
  };
  let label = names[head ?? ""] ?? head ?? "";
  if (head === "screen" && index) label = index === "menu" ? "App screen menu" : "App screen figures";
  else if (index && /^\d+$/.test(index)) label += ` ${Number(index) + 1}`;
  if (field) label += ` (${field})`;
  return label;
}

/**
 * Create or edit a product: every section of the public product page, the
 * publish workflow (draft → published → archived) and images from the media
 * library. Saving refreshes the website at once.
 */
export default function ProductForm({
  product,
  categories,
  media,
  services,
  canDelete,
}: {
  product: Product | null;
  categories: ProductCategory[];
  media: MediaItem[];
  services: ServiceOption[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const initial = useMemo(() => (product ? fromProduct(product) : NEW_PRODUCT), [product]);
  const [form, setForm] = useState<Form>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [library, setLibrary] = useState(media);
  const [picker, setPicker] = useState<"cover" | "screenshot" | null>(null);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const savedStatus: PublishStatus | null = product?.status ?? null;
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const err = (path: string) => errors.find((e) => e.path === path)?.message;
  const mediaById = useMemo(() => new Map(library.map((m) => [m.id, m])), [library]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function save(status: PublishStatus, successText: string) {
    setMessage(null);
    startTransition(async () => {
      const result = await saveProductAction(product?.id ?? null, { ...form, status });
      if (!result.ok) {
        setErrors(result.fields ?? []);
        setMessage({ kind: "error", text: result.error });
        document.getElementById("form-messages")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setErrors([]);
      setForm(fromProduct(result.data));
      setMessage({ kind: "ok", text: successText });
      if (!product) router.replace(`/admin/products/${result.data.id}`);
      else router.refresh();
    });
  }

  function remove() {
    if (!product) return;
    startTransition(async () => {
      const result = await deleteProductAction(product.id);
      if (!result.ok) {
        setConfirmDelete(false);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      router.replace("/admin/products");
    });
  }

  const colors = accentColors(form.accent);
  const isToken = (ACCENT_TOKENS as readonly string[]).includes(form.accent);
  const cover = form.coverMediaId ? mediaById.get(form.coverMediaId) : undefined;
  const usedImageIds = [...(form.coverMediaId ? [form.coverMediaId] : []), ...form.screenshots.map((s) => s.mediaId)];

  return (
    <div className="mx-auto max-w-5xl pb-28">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" />
        All products
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl" style={{ backgroundColor: colors.accent, color: colors.accentForeground }}>
          <ProductIcon name={form.icon} aria-hidden className="size-5" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{product ? form.name || "Untitled product" : "New product"}</h1>
        {savedStatus && <StatusBadge status={savedStatus} />}
        {product?.isSample && <span className="rounded-full bg-warning/15 px-2.5 py-1 text-xs font-semibold text-warning-foreground">Sample</span>}
      </div>
      {product && (
        <p className="mt-1.5 text-sm text-muted-foreground">
          Last saved {dateTimeFormat.format(new Date(product.updatedAt))}
          {product.updatedBy ? ` by ${product.updatedBy.name}` : ""}
          {product.publishedAt ? ` · first published ${dateTimeFormat.format(new Date(product.publishedAt))}` : ""}
        </p>
      )}

      {product && (
        <p className="mt-3 text-sm">
          <Link href={`/admin/sub-products?product=${product.id}`} className="font-medium text-primary hover:underline">
            Manage this product&apos;s modules
          </Link>
          <span className="text-muted-foreground"> · </span>
          <Link href={`/admin/sub-products/new?product=${product.id}`} className="font-medium text-primary hover:underline">
            Add a module
          </Link>
        </p>
      )}

      <nav aria-label="Form sections" className="mt-5 flex flex-wrap gap-1.5">
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border transition hover:bg-muted hover:text-foreground">
            {label}
          </a>
        ))}
      </nav>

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
                    {describePath(e.path)}: {e.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-6">
        <Section id="basics" title="Basics" description="How the product is named and shown in menus, cards and the footer.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Name"
              value={form.name}
              max={80}
              error={err("name")}
              placeholder="e.g. School Management System"
              onChange={(v) => setForm((f) => ({ ...f, name: v, slug: slugTouched ? f.slug : slugify(v) }))}
            />
            <TextField
              label="Web address (slug)"
              value={form.slug}
              max={80}
              mono
              error={err("slug")}
              hint={form.slug ? `itqanict.com/products/${form.slug}` : "Filled in from the name"}
              onChange={(v) => (setSlugTouched(true), set("slug", v))}
            />
            <div>
              <label htmlFor="category" className="text-sm font-medium">
                Category
              </label>
              <select
                id="category"
                value={form.categoryId ?? ""}
                onChange={(e) => set("categoryId", e.target.value || null)}
                className={cn(inputClass, "mt-1.5 h-10")}
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {categories.length === 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  <Link href="/admin/product-categories" className="font-medium text-primary hover:underline">
                    Create categories
                  </Link>{" "}
                  to group products.
                </p>
              )}
            </div>
            <TextField
              label="Status label (optional)"
              value={form.statusLabel}
              max={30}
              error={err("statusLabel")}
              placeholder="e.g. New, Coming soon"
              hint="Small pill next to the product name"
              onChange={(v) => set("statusLabel", v)}
            />
            <div>
              <label htmlFor="icon" className="text-sm font-medium">
                Icon
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: colors.accent, color: colors.accentForeground }}>
                  <ProductIcon name={form.icon} aria-hidden className="size-5" />
                </span>
                <select id="icon" value={form.icon} onChange={(e) => set("icon", e.target.value as Form["icon"])} className={cn(inputClass, "h-10")}>
                  {PRODUCT_ICON_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name.replace(/([a-z])([A-Z0-9])/g, "$1 $2")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="sortOrder" className="text-sm font-medium">
                  Order
                </label>
                <input
                  id="sortOrder"
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
                  className={cn(inputClass, "mt-1.5 h-10")}
                />
                <p className="mt-1 text-xs text-muted-foreground">Lower numbers come first</p>
              </div>
              <label className="mt-7 flex items-start gap-2 text-sm">
                <input type="checkbox" checked={form.isSample} onChange={(e) => set("isSample", e.target.checked)} className="mt-0.5 size-4 accent-[var(--primary)]" />
                <span>
                  Sample
                  <span className="block text-xs text-muted-foreground">Shows a “Sample” badge</span>
                </span>
              </label>
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-medium">Colour</legend>
            <p className="text-xs text-muted-foreground">Brand colours follow Brand identity changes and dark mode. A custom colour stays fixed.</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {ACCENT_TOKENS.map((token) => (
                <button
                  key={token}
                  type="button"
                  aria-pressed={form.accent === token}
                  onClick={() => set("accent", token)}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium capitalize ring-1 transition",
                    form.accent === token ? "ring-2 ring-primary" : "ring-border hover:bg-muted"
                  )}
                >
                  <span className="size-5 rounded-md ring-1 ring-foreground/10" style={{ backgroundColor: `var(--${token})` }} />
                  {token}
                </button>
              ))}
              <span className={cn("inline-flex h-10 items-center gap-2 rounded-xl px-2 ring-1", !isToken ? "ring-2 ring-primary" : "ring-border")}>
                <input
                  type="color"
                  aria-label="Custom colour"
                  value={!isToken && HEX_COLOR_PATTERN.test(form.accent) ? form.accent.toLowerCase() : "#0171e3"}
                  onChange={(e) => set("accent", e.target.value.toUpperCase())}
                  className="h-7 w-9 cursor-pointer rounded-md bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch]:border-0"
                />
                <span className="pr-1 font-mono text-sm">{isToken ? "Custom" : form.accent}</span>
              </span>
            </div>
            {err("accent") && <p className="mt-1 text-xs text-destructive">{err("accent")}</p>}
          </fieldset>

          <div>
            <label htmlFor="service" className="text-sm font-medium">
              Related service (optional)
            </label>
            <select
              id="service"
              value={form.relatedServiceSlug ?? ""}
              onChange={(e) => set("relatedServiceSlug", e.target.value || null)}
              className={cn(inputClass, "mt-1.5 h-10")}
            >
              <option value="">None</option>
              {services.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.title}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted-foreground">Shown as “Built and supported by our … team” below the FAQs</p>
          </div>
        </Section>

        <Section id="headline" title="Headline" description="The top of the product page. The continuation appears in the Primary colour.">
          <TextField
            label="Headline"
            value={form.taglineLead}
            max={120}
            error={err("taglineLead")}
            placeholder="e.g. Run your whole school from one place."
            onChange={(v) => set("taglineLead", v)}
          />
          <TextField
            label="Headline continuation (optional)"
            value={form.taglineRest}
            max={160}
            error={err("taglineRest")}
            placeholder="e.g. Students, fees, attendance and results, always up to date."
            onChange={(v) => set("taglineRest", v)}
          />
          <TextArea label="Description" value={form.description} max={600} rows={4} error={err("description")} onChange={(v) => set("description", v)} />
        </Section>

        <Section id="screen" title="App screen" description="Labels inside the app screen drawn on the page (used when there is no main image).">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium">Menu items (3 to 8)</p>
              <div className="mt-2 space-y-2">
                {form.screen.menu.map((item, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={item}
                      maxLength={20}
                      aria-label={`Menu item ${i + 1}`}
                      onChange={(e) => set("screen", { ...form.screen, menu: form.screen.menu.map((m, j) => (j === i ? e.target.value : m)) })}
                      className={cn(inputClass, "h-9")}
                    />
                    <button
                      type="button"
                      aria-label={`Remove menu item ${i + 1}`}
                      disabled={form.screen.menu.length <= 3}
                      onClick={() => set("screen", { ...form.screen, menu: form.screen.menu.filter((_, j) => j !== i) })}
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-destructive transition hover:bg-destructive/10 disabled:opacity-30"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </div>
                ))}
                {form.screen.menu.length < 8 && (
                  <button
                    type="button"
                    onClick={() => set("screen", { ...form.screen, menu: [...form.screen.menu, ""] })}
                    className="h-9 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted"
                  >
                    Add menu item
                  </button>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Figures (1 to 4)</p>
              <div className="mt-2 space-y-2">
                {form.screen.stats.map((stat, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={stat.label}
                      maxLength={20}
                      placeholder="Label"
                      aria-label={`Figure ${i + 1} label`}
                      onChange={(e) => set("screen", { ...form.screen, stats: form.screen.stats.map((s, j) => (j === i ? { ...s, label: e.target.value } : s)) })}
                      className={cn(inputClass, "h-9")}
                    />
                    <input
                      value={stat.value}
                      maxLength={12}
                      placeholder="Value"
                      aria-label={`Figure ${i + 1} value`}
                      onChange={(e) => set("screen", { ...form.screen, stats: form.screen.stats.map((s, j) => (j === i ? { ...s, value: e.target.value } : s)) })}
                      className={cn(inputClass, "h-9 w-28 shrink-0")}
                    />
                    <button
                      type="button"
                      aria-label={`Remove figure ${i + 1}`}
                      disabled={form.screen.stats.length <= 1}
                      onClick={() => set("screen", { ...form.screen, stats: form.screen.stats.filter((_, j) => j !== i) })}
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-destructive transition hover:bg-destructive/10 disabled:opacity-30"
                    >
                      <X aria-hidden className="size-4" />
                    </button>
                  </div>
                ))}
                {form.screen.stats.length < 4 && (
                  <button
                    type="button"
                    onClick={() => set("screen", { ...form.screen, stats: [...form.screen.stats, { label: "", value: "" }] })}
                    className="h-9 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted"
                  >
                    Add figure
                  </button>
                )}
              </div>
            </div>
          </div>
        </Section>

        <Section id="benefits" title="Benefits" description="Short highlights under the headline (1 to 6; at least one to publish).">
          <ListEditor
            items={form.benefits}
            onChange={(v) => set("benefits", v)}
            create={() => ({ title: "", text: "" })}
            itemLabel="Benefit"
            max={6}
            error={err("benefits")}
            render={(b, update, i) => (
              <>
                <TextField label="Title" value={b.title} max={60} error={err(`benefits.${i}.title`)} onChange={(v) => update({ title: v })} />
                <TextArea label="Text" value={b.text} max={200} rows={2} error={err(`benefits.${i}.text`)} onChange={(v) => update({ text: v })} />
              </>
            )}
          />
        </Section>

        <Section id="features" title="Features" description="Each feature gets a card with a small drawing beside it (at least one to publish).">
          <ListEditor
            items={form.features}
            onChange={(v) => set("features", v)}
            create={(): Form["features"][number] => ({ title: "", text: "", icon: "Sparkles", snippet: "chart" })}
            itemLabel="Feature"
            max={12}
            error={err("features")}
            render={(f, update, i) => (
              <>
                <TextField label="Title" value={f.title} max={80} error={err(`features.${i}.title`)} onChange={(v) => update({ title: v })} />
                <TextArea label="Text" value={f.text} max={300} rows={2} error={err(`features.${i}.text`)} onChange={(v) => update({ text: v })} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-medium">
                    Icon
                    <span className="flex items-center gap-2">
                      <ProductIcon name={f.icon} aria-hidden className="size-5 shrink-0 text-primary" />
                      <select value={f.icon} onChange={(e) => update({ icon: e.target.value as typeof f.icon })} className={cn(inputClass, "h-9 font-normal")}>
                        {PRODUCT_ICON_NAMES.map((name) => (
                          <option key={name} value={name}>
                            {name.replace(/([a-z])([A-Z0-9])/g, "$1 $2")}
                          </option>
                        ))}
                      </select>
                    </span>
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Drawing
                    <select value={f.snippet} onChange={(e) => update({ snippet: e.target.value as typeof f.snippet })} className={cn(inputClass, "h-9 font-normal capitalize")}>
                      {SNIPPET_KINDS.map((kind) => (
                        <option key={kind} value={kind}>
                          {kind}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </>
            )}
          />
        </Section>

        <Section id="audience" title="Who it's for" description="Sectors or kinds of organisation, shown as pills (up to 12).">
          <div className="flex flex-wrap gap-2">
            {form.sectors.map((s, i) => (
              <span key={i} className="inline-flex items-center gap-1 rounded-full bg-muted py-1 pl-1 pr-1.5 ring-1 ring-border">
                <input
                  value={s}
                  maxLength={60}
                  aria-label={`Sector ${i + 1}`}
                  onChange={(e) => set("sectors", form.sectors.map((x, j) => (j === i ? e.target.value : x)))}
                  className="h-7 w-44 rounded-full bg-transparent px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
                />
                <button
                  type="button"
                  aria-label={`Remove sector ${i + 1}`}
                  onClick={() => set("sectors", form.sectors.filter((_, j) => j !== i))}
                  className="flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-destructive"
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              </span>
            ))}
            {form.sectors.length < 12 && (
              <button type="button" onClick={() => set("sectors", [...form.sectors, ""])} className="h-9 rounded-full px-3 text-sm font-medium ring-1 ring-border hover:bg-muted">
                Add sector
              </button>
            )}
          </div>
          {errors.some((e) => e.path.startsWith("sectors")) && <p className="text-xs text-destructive">Fill in or remove empty sectors.</p>}
        </Section>

        <Section id="steps" title="How it works" description="The steps from first demo to going live (up to 8).">
          <ListEditor
            items={form.steps}
            onChange={(v) => set("steps", v)}
            create={() => ({ title: "", text: "" })}
            itemLabel="Step"
            max={8}
            render={(s, update, i) => (
              <>
                <TextField label="Title" value={s.title} max={60} error={err(`steps.${i}.title`)} onChange={(v) => update({ title: v })} />
                <TextArea label="Text" value={s.text} max={200} rows={2} error={err(`steps.${i}.text`)} onChange={(v) => update({ text: v })} />
              </>
            )}
          />
        </Section>

        <Section id="faqs" title="FAQs" description="Questions and answers at the bottom of the page (up to 20).">
          <ListEditor
            items={form.faqs}
            onChange={(v) => set("faqs", v)}
            create={() => ({ question: "", answer: "" })}
            itemLabel="Question"
            max={20}
            render={(q, update, i) => (
              <>
                <TextField label="Question" value={q.question} max={200} error={err(`faqs.${i}.question`)} onChange={(v) => update({ question: v })} />
                <TextArea label="Answer" value={q.answer} max={1000} rows={3} error={err(`faqs.${i}.answer`)} onChange={(v) => update({ answer: v })} />
              </>
            )}
          />
        </Section>

        <Section id="images" title="Images" description="Real screenshots from the media library. Without a main image, the drawn app screen is used.">
          <div>
            <p className="text-sm font-medium">Main image</p>
            {cover ? (
              <div className="mt-2 flex flex-wrap items-end gap-3">
                <span className="relative block h-32 w-52 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
                  <Image src={cover.url} alt={cover.altText} fill unoptimized sizes="13rem" className="object-cover" />
                </span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPicker("cover")} className="h-9 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted">
                    Change
                  </button>
                  <button type="button" onClick={() => set("coverMediaId", null)} className="h-9 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-muted">
                    Use drawn screen
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPicker("cover")}
                className="mt-2 inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted"
              >
                <ImagePlus aria-hidden className="size-4" />
                Choose main image
              </button>
            )}
          </div>

          <div>
            <p className="text-sm font-medium">Screenshots (up to 12)</p>
            <p className="text-xs text-muted-foreground">Shown in a “See it in action” gallery after the features.</p>
            <ListEditor
              items={form.screenshots}
              onChange={(v) => set("screenshots", v)}
              create={() => ({ mediaId: "", caption: "" })}
              itemLabel="Screenshot"
              max={12}
              hideAdd
              render={(s, update, i) => {
                const m = mediaById.get(s.mediaId);
                return (
                  <div className="flex flex-wrap items-start gap-3">
                    <span className="relative block h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
                      {m && <Image src={m.url} alt={m.altText} fill unoptimized sizes="8rem" className="object-cover" />}
                    </span>
                    <TextField
                      label="Caption (optional)"
                      value={s.caption}
                      max={200}
                      error={err(`screenshots.${i}.caption`)}
                      className="min-w-48 flex-1"
                      onChange={(v) => update({ caption: v })}
                    />
                  </div>
                );
              }}
            />
            {form.screenshots.length < 12 && (
              <button
                type="button"
                onClick={() => setPicker("screenshot")}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted"
              >
                <ImagePlus aria-hidden className="size-4" />
                Add screenshot
              </button>
            )}
            {err("screenshots") && <p className="mt-1 text-xs text-destructive">{err("screenshots")}</p>}
          </div>
        </Section>

        <Section id="seo" title="Search engines" description="Optional. Leave empty to use the product name and description.">
          <TextField label="Search title" value={form.seoTitle} max={70} error={err("seoTitle")} placeholder={`${form.name || "Product name"} | Itqaan`} onChange={(v) => set("seoTitle", v)} />
          <TextArea
            label="Search description"
            value={form.seoDescription}
            max={170}
            rows={2}
            error={err("seoDescription")}
            placeholder={form.description.slice(0, 160)}
            onChange={(v) => set("seoDescription", v)}
          />
        </Section>
      </div>

      {/* Action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-5 py-3 sm:px-8">
          <p className="mr-auto text-sm text-muted-foreground">{dirty ? "Unsaved changes" : product ? "All changes saved" : "Not saved yet"}</p>

          {product && savedStatus === "PUBLISHED" && (
            <a
              href={`/products/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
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
              {product && canDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label="Delete product"
                  className="flex size-10 items-center justify-center rounded-xl text-destructive ring-1 ring-destructive/30 transition hover:bg-destructive/10"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              )}
              {product && savedStatus !== "ARCHIVED" && (
                <ActionButton onClick={() => save("ARCHIVED", "Archived. It's no longer on the website.")} pending={pending} variant="ghost">
                  Archive
                </ActionButton>
              )}
              {savedStatus === "PUBLISHED" ? (
                <>
                  <ActionButton onClick={() => save("DRAFT", "Unpublished. It's now a draft and hidden from the website.")} pending={pending} variant="outline">
                    Unpublish
                  </ActionButton>
                  <ActionButton onClick={() => save("PUBLISHED", "Saved. The website shows the changes now.")} pending={pending} disabled={!dirty}>
                    Save changes
                  </ActionButton>
                </>
              ) : (
                <>
                  <ActionButton
                    onClick={() => save(savedStatus === "ARCHIVED" ? "ARCHIVED" : "DRAFT", "Saved as a draft.")}
                    pending={pending}
                    variant="outline"
                    disabled={Boolean(product) && !dirty}
                  >
                    {savedStatus === "ARCHIVED" ? "Save" : "Save draft"}
                  </ActionButton>
                  <ActionButton onClick={() => save("PUBLISHED", "Published. It's live on the website.")} pending={pending}>
                    Publish
                  </ActionButton>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <ImagePicker
        open={picker !== null}
        onClose={() => setPicker(null)}
        title={picker === "cover" ? "Choose the main image" : "Add a screenshot"}
        library={library}
        selectedIds={usedImageIds}
        onUploaded={(item) => setLibrary((all) => [item, ...all])}
        onPick={(item) => {
          if (picker === "cover") set("coverMediaId", item.id);
          else set("screenshots", [...form.screenshots, { mediaId: item.id, caption: "" }]);
          setPicker(null);
        }}
      />
    </div>
  );
}

function ActionButton({
  onClick,
  pending,
  disabled,
  variant = "primary",
  children,
}: {
  onClick: () => void;
  pending: boolean;
  disabled?: boolean;
  variant?: "primary" | "outline" | "ghost";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending || disabled}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:opacity-50",
        variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === "outline" && "ring-1 ring-border hover:bg-muted",
        variant === "ghost" && "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {pending && variant === "primary" && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
