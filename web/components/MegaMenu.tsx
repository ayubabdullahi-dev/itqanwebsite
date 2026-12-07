"use client";

import { Suspense, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Delay before closing, so the menu doesn't vanish if the cursor slips. */
const CLOSE_DELAY_MS = 160;

export type MegaMenuItem = {
  key: string;
  href: string;
  title: string;
  text: string;
  icon: LucideIcon;
};

export type MegaMenuColumn = {
  key: string;
  title: string;
  href: string;
  items: MegaMenuItem[];
};

export type MegaMenuCard = {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
};

export type MegaMenuConfig = {
  /** Where clicking the navbar trigger goes, e.g. "/services". */
  href: string;
  columns: MegaMenuColumn[];
  footer: { label: string; href: string; note: string };
  card: MegaMenuCard;
  /** Panel width class; defaults to the full-width Services size. */
  widthClass?: string;
};

/**
 * Shared desktop mega menu used by both Services and Products, so the two
 * menus always look and behave identically: a floating rounded panel under
 * the navbar, one column per group (header + divider, items with line icons),
 * a footer row, and a navy card on the right. Opens on hover or keyboard
 * focus, closes on mouse-out (after a short delay), Escape, or choosing a
 * link. Clicking the trigger itself still navigates to `href`.
 */
export function MegaMenu({
  config,
  linkClassName,
  label,
}: {
  config: MegaMenuConfig;
  linkClassName: string;
  label: React.ReactNode;
}) {
  const { columns, footer, card } = config;
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const panelId = useId();

  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  /** Room left between the panel's top and the bottom of the window. */
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);
  const measure = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    // The panel sits 12px (pt-3) under the nav row; leave 16px at the bottom.
    const navBottom = trigger.closest("nav")?.getBoundingClientRect().bottom ?? 0;
    setMaxHeight(Math.max(260, window.innerHeight - navBottom - 12 - 16));
  };
  const openNow = () => {
    cancelClose();
    measure();
    setOpen(true);
  };

  // Keep the cap right if the window is resized while open.
  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open]);
  const closeSoon = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };
  const closeNow = () => {
    cancelClose();
    setOpen(false);
  };

  useEffect(() => cancelClose, []);

  const CardIcon = card.icon;

  return (
    // `static` on purpose: the panel positions itself against the whole nav
    // (centred), not against the trigger.
    <div
      className="static"
      onPointerEnter={(e) => e.pointerType === "mouse" && openNow()}
      onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
      onFocus={openNow}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
          closeNow();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          closeNow();
          triggerRef.current?.focus();
        }
      }}
    >
      <Link
        ref={triggerRef}
        href={config.href}
        onClick={closeNow}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(linkClassName, "group/roll flex items-center gap-1.5", open && "bg-primary/5 text-primary")}
      >
        {label}
        <ChevronDown
          aria-hidden
          className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
        />
      </Link>

      {/* Panel. pt-3 (not margin) bridges the gap so hover isn't lost. */}
      <div
        id={panelId}
        className={cn(
          "absolute left-1/2 top-full -translate-x-1/2 pt-3",
          config.widthClass ?? "w-[min(78rem,calc(100vw-2rem))]",
          " transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
        )}
      >
        <div
          className="flex overflow-hidden rounded-[1.75rem] bg-card shadow-[0_30px_70px_-25px_color-mix(in_oklab,var(--ink)_35%,transparent)] ring-1 ring-foreground/8"
          style={{ maxHeight }}
        >
          {/* Columns. On short windows this area scrolls; the footer and
              card stay in view. */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            {/* One column per group, header row on top with a divider under
                it, items listed top to bottom, thin lines between columns. */}
            <div
              className="grid min-h-0 flex-1 divide-x divide-foreground/8 overflow-y-auto overscroll-contain"
              style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
            >
              {columns.map((column) => (
                <section
                  key={column.key}
                  aria-labelledby={`${panelId}-${column.key}`}
                  className="flex min-w-0 flex-col"
                >
                  <Link
                    id={`${panelId}-${column.key}`}
                    href={column.href}
                    onClick={closeNow}
                    className="sticky top-0 z-10 block border-b border-foreground/8 bg-card px-5 py-4 text-[0.95rem] font-semibold text-foreground transition hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary xl:px-6 xl:text-base"
                  >
                    {column.title}
                  </Link>
                  <Suspense fallback={<MenuItemList items={column.items} pathname={null} onNavigate={closeNow} />}>
                    <CurrentMenuItemList items={column.items} onNavigate={closeNow} />
                  </Suspense>
                </section>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-foreground/8 bg-surface-subtle px-6 py-4 lg:px-7">
              <Link
                href={footer.href}
                onClick={closeNow}
                className="group/all inline-flex items-center gap-2 text-sm font-semibold text-foreground transition hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                {footer.label}
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover/all:translate-x-1" />
              </Link>
              <span className="text-xs text-foreground/50">{footer.note}</span>
            </div>
          </div>

          {/* Navy card */}
          <aside className="relative isolate hidden w-72 shrink-0 flex-col justify-between overflow-hidden bg-accent p-7 text-white xl:flex">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 -z-10 size-56 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_35%,transparent),transparent)] blur-xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-20 -left-16 -z-10 size-60 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_70%,transparent),transparent)] blur-xl"
            />
            <div>
              <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 text-secondary ring-1 ring-white/15">
                <CardIcon aria-hidden className="size-5" />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                {card.eyebrow}
              </p>
              <p className="mt-2 text-xl font-semibold leading-snug">{card.title}</p>
              <p className="mt-3 text-sm leading-6 text-white/70">{card.text}</p>
            </div>
            <Link
              href={card.cta.href}
              onClick={closeNow}
              className="group/cta mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-secondary px-5 text-sm font-semibold text-secondary-foreground transition hover:bg-[color-mix(in_oklab,var(--color-secondary),var(--ink)_8%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              {card.cta.label}
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover/cta:translate-x-1" />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

/**
 * Mobile version inside the hamburger menu: the label expands into the
 * items grouped by column. Shared by Services and Products.
 */
export function MobileMegaMenu({
  config,
  label,
  linkClassName,
  onNavigate,
}: {
  config: MegaMenuConfig;
  label: string;
  linkClassName: string;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const listId = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        className={cn(linkClassName, "flex w-full items-center justify-between text-left")}
      >
        {label}
        <ChevronDown
          aria-hidden
          className={cn("size-4 transition-transform", open && "rotate-180")}
        />
      </button>
      <div id={listId} hidden={!open} className="ml-3 space-y-4 border-l-2 border-secondary py-2 pl-4">
        {config.columns.map((column) => (
          <div key={column.key}>
            <p className="px-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-foreground/50">
              {column.title}
            </p>
            <ul className="mt-1">
              {column.items.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className="block rounded-lg px-2 py-2 text-sm font-medium text-foreground transition hover:bg-secondary/20 hover:text-primary"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Link
          href={config.footer.href}
          onClick={onNavigate}
          className="inline-flex items-center gap-2 px-2 text-sm font-semibold text-primary"
        >
          {config.footer.label}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </div>
  );
}

/**
 * One column's links. The current page's link is highlighted; reading the
 * address happens in CurrentMenuItemList inside <Suspense>, so pages rendered
 * on demand (e.g. a newly published product) don't block on it. The fallback
 * is the same list without the highlight.
 */
function MenuItemList({ items, pathname, onNavigate }: { items: MegaMenuItem[]; pathname: string | null; onNavigate: () => void }) {
  return (
    <ul className="space-y-1 px-3 py-3 xl:px-4">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group/item flex items-start gap-3 rounded-xl px-2 py-2.5 transition focus-visible:outline-2 focus-visible:outline-primary",
                active ? "bg-muted" : "hover:bg-muted"
              )}
            >
              {/* Plain line icon in brand blue; lime on hover. */}
              <Icon
                aria-hidden
                strokeWidth={1.8}
                className={cn(
                  "mt-0.5 size-5 shrink-0 transition-colors duration-300",
                  active
                    ? "text-[color-mix(in_oklab,var(--color-secondary),var(--ink)_15%)]"
                    : "text-primary group-hover/item:text-[color-mix(in_oklab,var(--color-secondary),var(--ink)_15%)]"
                )}
              />
              <span className="min-w-0">
                <span className="block text-[0.9rem] font-medium leading-5 text-foreground group-hover/item:text-primary">
                  {item.title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-foreground/55">
                  {item.text}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function CurrentMenuItemList(props: { items: MegaMenuItem[]; onNavigate: () => void }) {
  return <MenuItemList {...props} pathname={usePathname()} />;
}
