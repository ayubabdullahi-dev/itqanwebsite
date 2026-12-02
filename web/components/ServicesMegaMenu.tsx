"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, MessagesSquare } from "lucide-react";

import { cn } from "@/lib/utils";
import { SERVICE_CATEGORIES } from "@/lib/services";

/** Delay before closing, so the menu doesn't vanish if the cursor slips. */
const CLOSE_DELAY_MS = 160;

const SERVICE_COUNT = SERVICE_CATEGORIES.reduce(
  (n, c) => n + c.services.length,
  0
);

/**
 * Desktop "Services" mega menu: a floating rounded panel under the navbar
 * with every service grouped by category (icon tile, title, tagline) and a
 * navy "free consultation" card. Opens on hover or keyboard focus, closes on
 * mouse-out (after a short delay), Escape, or choosing a link. Clicking
 * "Services" itself still goes to /services.
 */
export function ServicesMegaMenu({
  linkClassName,
  label,
}: {
  linkClassName: string;
  label: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const panelId = useId();
  const pathname = usePathname();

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
        href="/services"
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
          "absolute left-1/2 top-full w-[min(78rem,calc(100vw-2rem))] -translate-x-1/2 pt-3 transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
        )}
      >
        <div
          className="flex overflow-hidden rounded-[1.75rem] bg-white shadow-[0_30px_70px_-25px_rgba(14,27,61,0.35)] ring-1 ring-[#0e1b3d]/8"
          style={{ maxHeight }}
        >
          {/* Categories. On short windows this area scrolls; the footer and
              consultation card stay in view. */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            {/* J-Tech style: one column per category, header row on top with a
                divider under it, services listed top to bottom, thin lines
                between columns. */}
            <div className="grid min-h-0 flex-1 grid-cols-4 divide-x divide-[#0e1b3d]/8 overflow-y-auto overscroll-contain">
              {SERVICE_CATEGORIES.map((category) => (
                <section
                  key={category.slug}
                  aria-labelledby={`${panelId}-${category.slug}`}
                  className="flex min-w-0 flex-col"
                >
                  <Link
                    id={`${panelId}-${category.slug}`}
                    href={`/services#${category.slug}`}
                    onClick={closeNow}
                    className="sticky top-0 z-10 block border-b border-[#0e1b3d]/8 bg-white px-5 py-4 text-[0.95rem] font-semibold text-[#0e1b3d] transition hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary xl:px-6 xl:text-base"
                  >
                    {category.title}
                  </Link>
                  <ul className="space-y-1 px-3 py-3 xl:px-4">

                    {category.services.map((service) => {
                      const Icon = service.icon;
                      const href = `/services/${service.slug}`;
                      const active = pathname === href;
                      return (
                        <li key={service.slug}>
                          <Link
                            href={href}
                            onClick={closeNow}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "group/item flex items-start gap-3 rounded-xl px-2 py-2.5 transition focus-visible:outline-2 focus-visible:outline-primary",
                              active ? "bg-[#f3f5f9]" : "hover:bg-[#f3f5f9]"
                            )}
                          >
                            {/* Plain line icon like J-Tech's, in brand blue; lime on hover. */}
                            <Icon
                              aria-hidden
                              strokeWidth={1.8}
                              className={cn(
                                "mt-0.5 size-5 shrink-0 transition-colors duration-300",
                                active
                                  ? "text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_15%)]"
                                  : "text-primary group-hover/item:text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_15%)]"
                              )}
                            />
                            <span className="min-w-0">
                              <span className="block text-[0.9rem] font-medium leading-5 text-[#0e1b3d] group-hover/item:text-primary">
                                {service.title}
                              </span>
                              <span className="mt-1 block text-xs leading-5 text-[#0e1b3d]/55">
                                {service.tagline}
                              </span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#0e1b3d]/8 bg-[#f8f9fb] px-6 py-4 lg:px-7">
              <Link
                href="/services"
                onClick={closeNow}
                className="group/all inline-flex items-center gap-2 text-sm font-semibold text-[#0e1b3d] transition hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                View all services
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover/all:translate-x-1" />
              </Link>
              <span className="text-xs text-[#0e1b3d]/50">
                {SERVICE_COUNT} services across {SERVICE_CATEGORIES.length} areas
              </span>
            </div>
          </div>

          {/* Consultation card */}
          <aside className="relative isolate hidden w-72 shrink-0 flex-col justify-between overflow-hidden bg-[#0e1b3d] p-7 text-white xl:flex">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 -z-10 size-56 rounded-full bg-[radial-gradient(closest-side,rgba(169,207,56,0.35),transparent)] blur-xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-20 -left-16 -z-10 size-60 rounded-full bg-[radial-gradient(closest-side,rgba(66,90,168,0.7),transparent)] blur-xl"
            />
            <div>
              <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 text-secondary ring-1 ring-white/15">
                <MessagesSquare aria-hidden className="size-5" />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Free consultation
              </p>
              <p className="mt-2 text-xl font-semibold leading-snug">
                Not sure where to start?
              </p>
              <p className="mt-3 text-sm leading-6 text-white/70">
                Tell us about your goals and we&apos;ll recommend the right
                solution for your organization.
              </p>
            </div>
            <Link
              href="/contact"
              onClick={closeNow}
              className="group/cta mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-secondary px-5 text-sm font-semibold text-[#0e1b3d] transition hover:bg-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_8%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              Book a consultation
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover/cta:translate-x-1" />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

/**
 * Mobile version inside the hamburger menu: "Services" expands into the
 * services grouped by category.
 */
export function MobileServicesMenu({
  linkClassName,
  onNavigate,
}: {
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
        Services
        <ChevronDown
          aria-hidden
          className={cn("size-4 transition-transform", open && "rotate-180")}
        />
      </button>
      <div id={listId} hidden={!open} className="ml-3 space-y-4 border-l-2 border-secondary py-2 pl-4">
        {SERVICE_CATEGORIES.map((category) => (
          <div key={category.slug}>
            <p className="px-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-[#0e1b3d]/50">
              {category.title}
            </p>
            <ul className="mt-1">
              {category.services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    onClick={onNavigate}
                    className="block rounded-lg px-2 py-2 text-sm font-medium text-[#18181B] transition hover:bg-secondary/20 hover:text-primary"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Link
          href="/services"
          onClick={onNavigate}
          className="inline-flex items-center gap-2 px-2 text-sm font-semibold text-primary"
        >
          View all services
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </div>
  );
}
