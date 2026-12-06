import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { brandForegrounds, type BrandColors, type BrandLogoImage } from "@itqaan/shared";

import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * A miniature of the website using the draft colours. The theme-light /
 * theme-dark class re-declares every design token on this element, so the
 * inline brand variables flow through exactly as they will on the real site.
 */
export default function BrandPreview({
  mode,
  colors,
  logo,
  logoDark,
}: {
  mode: "light" | "dark";
  colors: BrandColors;
  logo: BrandLogoImage | null;
  logoDark: BrandLogoImage | null;
}) {
  const fg = brandForegrounds(colors);
  const vars = {
    "--brand-primary": colors.primary,
    "--brand-secondary": colors.secondary,
    "--brand-accent": colors.accent,
    "--brand-primary-foreground": fg.primary,
    "--brand-secondary-foreground": fg.secondary,
    "--brand-accent-foreground": fg.accent,
  } as React.CSSProperties;
  const shownLogo = mode === "dark" ? (logoDark ?? logo) : (logo ?? logoDark);

  return (
    <figure className="m-0">
      <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {mode === "light" ? "Light mode" : "Dark mode"}
      </figcaption>
      <div
        className={cn(mode === "light" ? "theme-light" : "theme-dark", "overflow-hidden rounded-2xl bg-background text-foreground ring-1 ring-border")}
        style={vars}
        aria-label={`Website preview in ${mode} mode`}
        role="img"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          {shownLogo ? (
            <Image src={shownLogo.url} alt="" width={shownLogo.width} height={shownLogo.height} unoptimized className="h-7 w-auto max-w-32 object-contain" />
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary font-display text-sm font-bold text-primary-foreground">
                {BRAND.markLetter}
              </span>
              <span className="font-display text-base font-bold text-primary">{BRAND.name}</span>
            </span>
          )}
          <span className="hidden gap-3 text-xs font-medium text-foreground/70 sm:flex">
            <span>Services</span>
            <span>Products</span>
            <span className="text-primary">Blog</span>
          </span>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">Contact</span>
        </div>

        {/* Hero */}
        <div className="px-4 py-5">
          <span className="inline-block rounded-full bg-secondary/20 px-2.5 py-0.5 text-[0.65rem] font-semibold text-secondary-ink">Technology solutions</span>
          <p className="mt-2 font-display text-lg font-bold leading-snug text-foreground">Software that helps your organisation grow</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Read more on our <span className="font-semibold text-primary underline underline-offset-2">services page</span>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
              Get started <ArrowRight aria-hidden className="size-3" />
            </span>
            <span className="rounded-xl px-3 py-1.5 text-xs font-semibold text-foreground ring-1 ring-border">Our products</span>
          </div>
        </div>

        {/* Accent panel */}
        <div className="mx-4 mb-4 rounded-xl bg-accent px-4 py-3 text-accent-foreground">
          <p className="text-sm font-semibold">Ready to start a project?</p>
          <p className="text-xs opacity-80">Talk to our team in Mogadishu.</p>
        </div>
      </div>
    </figure>
  );
}
