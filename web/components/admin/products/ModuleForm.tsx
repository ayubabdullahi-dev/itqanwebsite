"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, ImagePlus, LoaderCircle, Trash2 } from "lucide-react";

import {
  PRODUCT_ICON_NAMES,
  slugify,
  type MediaItem,
  type ProductListItem,
  type PublishStatus,
  type SubProduct,
  type SubProductData,
} from "@itqaan/shared";

import type { FieldError } from "@/app/admin/(dashboard)/products/actions";
import { deleteModuleAction, saveModuleAction } from "@/app/admin/(dashboard)/sub-products/actions";
import { dateTimeFormat } from "@/components/admin/media/format";
import { accentColors } from "@/lib/product-accent";
import { ProductIcon } from "@/lib/product-icons";
import { cn } from "@/lib/utils";

import { adminPageClass } from "@/components/admin/AdminPage";

import { ListEditor, Section, TextArea, TextField, inputClass } from "./FormParts";
import ImagePicker from "./ImagePicker";
import StatusBadge from "./StatusBadge";

type Form = SubProductData;

function fromModule(m: SubProduct): Form {
  return {
    productId: m.productId,
    name: m.name,
    slug: m.slug,
    status: m.status,
    icon: m.icon,
    summary: m.summary,
    description: m.description,
    features: m.features,
    faqs: m.faqs,
    coverMediaId: m.cover?.mediaId ?? null,
    screenshots: m.screenshots.map((s) => ({ mediaId: s.mediaId, caption: s.caption })),
    seoTitle: m.seoTitle,
    seoDescription: m.seoDescription,
    sortOrder: m.sortOrder,
  };
}

const LABELS: Record<string, string> = {
  productId: "Product",
  name: "Name",
  slug: "Web address",
  icon: "Icon",
  summary: "Summary",
  description: "Description",
  features: "Feature",
  faqs: "FAQ",
  screenshots: "Screenshot",
  seoTitle: "Search title",
  seoDescription: "Search description",
};
const describe = (path: string) => {
  const [head, index, field] = path.split(".");
  return `${LABELS[head ?? ""] ?? head}${index && /^\d+$/.test(index) ? ` ${Number(index) + 1}` : ""}${field ? ` (${field})` : ""}`;
};

/** Create or edit a product module (sub-product, decision D4). */
export default function ModuleForm({
  module: saved,
  products,
  defaultProductId,
  media,
  canDelete,
}: {
  module: SubProduct | null;
  products: ProductListItem[];
  defaultProductId: string | null;
  media: MediaItem[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const initial = useMemo<Form>(
    () =>
      saved
        ? fromModule(saved)
        : {
            productId: defaultProductId ?? products[0]?.id ?? "",
            name: "",
            slug: "",
            status: "DRAFT",
            icon: "Layers",
            summary: "",
            description: "",
            features: [],
            faqs: [],
            coverMediaId: null,
            screenshots: [],
            seoTitle: "",
            seoDescription: "",
            sortOrder: 0,
          },
    [saved, defaultProductId, products]
  );
  const [form, setForm] = useState<Form>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(saved));
  const [library, setLibrary] = useState(media);
  const [picker, setPicker] = useState<"cover" | "screenshot" | null>(null);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const err = (path: string) => errors.find((e) => e.path === path)?.message;
  const mediaById = useMemo(() => new Map(library.map((m) => [m.id, m])), [library]);
  const product = products.find((p) => p.id === form.productId);
  const colors = accentColors(product?.accent ?? "primary");
  const savedStatus: PublishStatus | null = saved?.status ?? null;
  const cover = form.coverMediaId ? mediaById.get(form.coverMediaId) : undefined;
  const liveUrl = saved && product ? `/products/${product.slug}/${saved.slug}` : null;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function save(status: PublishStatus, successText: string) {
    setMessage(null);
    startTransition(async () => {
      const result = await saveModuleAction(saved?.id ?? null, { ...form, status });
      if (!result.ok) {
        setErrors(result.fields ?? []);
        setMessage({ kind: "error", text: result.error });
        document.getElementById("form-messages")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setErrors([]);
      setForm(fromModule(result.data));
      setMessage({ kind: "ok", text: successText });
      if (!saved) router.replace(`/admin/sub-products/${result.data.id}`);
      else router.refresh();
    });
  }

  function remove() {
    if (!saved) return;
    startTransition(async () => {
      const result = await deleteModuleAction(saved.id);
      if (!result.ok) {
        setConfirmDelete(false);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      router.replace(`/admin/sub-products?product=${saved.productId}`);
    });
  }

  const button = "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:opacity-50";

  return (
    <div className={cn(adminPageClass(), "pb-28")}>
      <Link href={`/admin/sub-products${form.productId ? `?product=${form.productId}` : ""}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" />
        All modules
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl" style={{ backgroundColor: colors.accent, color: colors.accentForeground }}>
          <ProductIcon name={form.icon} aria-hidden className="size-5" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{saved ? form.name || "Untitled module" : "New module"}</h1>
        {savedStatus && <StatusBadge status={savedStatus} />}
      </div>
      {saved && (
        <p className="mt-1.5 text-sm text-muted-foreground">
          Last saved {dateTimeFormat.format(new Date(saved.updatedAt))}
          {saved.updatedBy ? ` by ${saved.updatedBy.name}` : ""}
        </p>
      )}
      {product && product.status !== "PUBLISHED" && (
        <p className="mt-3 rounded-xl bg-warning/15 px-4 py-2.5 text-sm text-warning-foreground">
          The {product.name} is not published, so its modules aren&apos;t on the website yet, even when published.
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
        <Section id="basics" title="Basics">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div>
              <label htmlFor="product" className="text-sm font-medium">
                Product
              </label>
              <select id="product" value={form.productId} onChange={(e) => set("productId", e.target.value)} className={cn(inputClass, "mt-1.5 h-10")}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {err("productId") && <p className="mt-1 text-xs text-destructive">{err("productId")}</p>}
            </div>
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
            <TextField
              label="Name"
              value={form.name}
              max={80}
              error={err("name")}
              placeholder="e.g. Fees & payments"
              onChange={(v) => setForm((f) => ({ ...f, name: v, slug: slugTouched ? f.slug : slugify(v) }))}
            />
            <TextField
              label="Web address (slug)"
              value={form.slug}
              max={80}
              mono
              error={err("slug")}
              hint={product && form.slug ? `itqanict.com/products/${product.slug}/${form.slug}` : "Filled in from the name"}
              onChange={(v) => (setSlugTouched(true), set("slug", v))}
            />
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
              <p className="mt-1 text-xs text-muted-foreground">Order on the product page (lower first)</p>
            </div>
          </div>
          <TextField
            label="Summary"
            value={form.summary}
            max={160}
            error={err("summary")}
            hint="One line for the module's card on the product page"
            onChange={(v) => set("summary", v)}
          />
          <TextArea label="Description" value={form.description} max={1000} rows={5} error={err("description")} onChange={(v) => set("description", v)} />
        </Section>

        <Section id="features" title="Features" description="What the module does (at least one to publish).">
          <ListEditor
            items={form.features}
            onChange={(v) => set("features", v)}
            create={(): Form["features"][number] => ({ title: "", text: "", icon: "Sparkles" })}
            itemLabel="Feature"
            max={12}
            error={err("features")}
            render={(f, update, i) => (
              <>
                <TextField label="Title" value={f.title} max={80} error={err(`features.${i}.title`)} onChange={(v) => update({ title: v })} />
                <TextArea label="Text" value={f.text} max={300} rows={2} error={err(`features.${i}.text`)} onChange={(v) => update({ text: v })} />
                <label className="grid gap-1.5 text-sm font-medium sm:w-1/2">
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
              </>
            )}
          />
        </Section>

        <Section id="faqs" title="FAQs" description="Up to 12 questions and answers.">
          <ListEditor
            items={form.faqs}
            onChange={(v) => set("faqs", v)}
            create={() => ({ question: "", answer: "" })}
            itemLabel="Question"
            max={12}
            render={(q, update, i) => (
              <>
                <TextField label="Question" value={q.question} max={200} error={err(`faqs.${i}.question`)} onChange={(v) => update({ question: v })} />
                <TextArea label="Answer" value={q.answer} max={1000} rows={3} error={err(`faqs.${i}.answer`)} onChange={(v) => update({ answer: v })} />
              </>
            )}
          />
        </Section>

        <Section id="images" title="Images" description="Optional screenshots from the media library.">
          <div>
            <p className="text-sm font-medium">Main image</p>
            {cover ? (
              <div className="mt-2 flex flex-wrap items-end gap-3">
                <span className="relative block h-32 w-52 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
                  <Image src={cover.url} alt={cover.altText} fill unoptimized sizes="13rem" className="object-cover" />
                </span>
                <button type="button" onClick={() => setPicker("cover")} className="h-9 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted">
                  Change
                </button>
                <button type="button" onClick={() => set("coverMediaId", null)} className="h-9 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-muted">
                  Remove
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setPicker("cover")} className="mt-2 inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted">
                <ImagePlus aria-hidden className="size-4" />
                Choose main image
              </button>
            )}
          </div>
          <div>
            <p className="text-sm font-medium">Screenshots (up to 8)</p>
            <ListEditor
              items={form.screenshots}
              onChange={(v) => set("screenshots", v)}
              create={() => ({ mediaId: "", caption: "" })}
              itemLabel="Screenshot"
              max={8}
              hideAdd
              render={(s, update, i) => {
                const m = mediaById.get(s.mediaId);
                return (
                  <div className="flex flex-wrap items-start gap-3">
                    <span className="relative block h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
                      {m && <Image src={m.url} alt={m.altText} fill unoptimized sizes="8rem" className="object-cover" />}
                    </span>
                    <TextField label="Caption (optional)" value={s.caption} max={200} error={err(`screenshots.${i}.caption`)} className="min-w-48 flex-1" onChange={(v) => update({ caption: v })} />
                  </div>
                );
              }}
            />
            {form.screenshots.length < 8 && (
              <button type="button" onClick={() => setPicker("screenshot")} className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium ring-1 ring-border hover:bg-muted">
                <ImagePlus aria-hidden className="size-4" />
                Add screenshot
              </button>
            )}
          </div>
        </Section>

        <Section id="seo" title="Search engines" description="Optional. Leave empty to use the module name and summary.">
          <TextField label="Search title" value={form.seoTitle} max={70} error={err("seoTitle")} onChange={(v) => set("seoTitle", v)} />
          <TextArea label="Search description" value={form.seoDescription} max={170} rows={2} error={err("seoDescription")} onChange={(v) => set("seoDescription", v)} />
        </Section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur lg:left-64">
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 px-4 py-3 sm:px-5 lg:px-6">
          <p className="mr-auto text-sm text-muted-foreground">{dirty ? "Unsaved changes" : saved ? "All changes saved" : "Not saved yet"}</p>
          {liveUrl && savedStatus === "PUBLISHED" && product?.status === "PUBLISHED" && (
            <a href={liveUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground">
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
              {saved && canDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label="Delete module"
                  className="flex size-10 items-center justify-center rounded-xl text-destructive ring-1 ring-destructive/30 transition hover:bg-destructive/10"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              )}
              {saved && savedStatus !== "ARCHIVED" && (
                <button type="button" disabled={pending} onClick={() => save("ARCHIVED", "Archived. It's no longer on the website.")} className={cn(button, "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                  Archive
                </button>
              )}
              {savedStatus === "PUBLISHED" ? (
                <>
                  <button type="button" disabled={pending} onClick={() => save("DRAFT", "Unpublished. It's now a draft.")} className={cn(button, "ring-1 ring-border hover:bg-muted")}>
                    Unpublish
                  </button>
                  <button type="button" disabled={pending || !dirty} onClick={() => save("PUBLISHED", "Saved. The website shows the changes now.")} className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")}>
                    {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
                    Save changes
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={pending || (Boolean(saved) && !dirty)}
                    onClick={() => save(savedStatus === "ARCHIVED" ? "ARCHIVED" : "DRAFT", "Saved as a draft.")}
                    className={cn(button, "ring-1 ring-border hover:bg-muted")}
                  >
                    {savedStatus === "ARCHIVED" ? "Save" : "Save draft"}
                  </button>
                  <button type="button" disabled={pending} onClick={() => save("PUBLISHED", "Published.")} className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")}>
                    {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
                    Publish
                  </button>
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
        selectedIds={[...(form.coverMediaId ? [form.coverMediaId] : []), ...form.screenshots.map((s) => s.mediaId)]}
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
