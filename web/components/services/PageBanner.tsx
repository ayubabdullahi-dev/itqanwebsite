import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { InverseCorner } from "@/components/services/NotchedCard";

type Crumb = { label: string; href?: string };

/** Faint dot positions (server-rendered, so no hydration mismatch). */
const STARS = [
  [6, 18], [14, 62], [22, 30], [31, 74], [38, 12], [47, 48], [55, 22],
  [63, 66], [71, 16], [78, 52], [86, 28], [93, 70], [10, 44], [68, 40],
  [42, 82], [89, 10], [26, 54], [58, 84],
];

/**
 * Light navy-tinted banner (98% white, 2% navy) for inner pages, with the breadcrumb sitting in a
 * white notch at the bottom (inspired by Alifyaa's services page).
 */
export default function PageBanner({
  title,
  description,
  crumbs,
}: {
  title: ReactNode;
  description?: string;
  crumbs: Crumb[];
}) {
  return (
    <section className="relative isolate overflow-hidden bg-surface-subtle pb-24 pt-20 text-center text-foreground sm:pb-28 sm:pt-24">
      {/* Glows and stars */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* Thin green glow, centred behind the title */}
        <div className="absolute left-1/2 top-1/2 h-[22rem] w-[min(52rem,100%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_20%,transparent),transparent)] blur-2xl" />
        {STARS.map(([x, y], i) => (
          <span
            key={i}
            className="absolute size-0.5 rounded-full bg-foreground/20"
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        ))}
      </div>

      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <h1 className="text-balance text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8">
            {description}
          </p>
        )}
      </div>

      {/* Breadcrumb in a notch at the bottom */}
      <nav
        aria-label="Breadcrumb"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-[1.5rem] bg-background px-6 pt-3 sm:px-8"
      >
        <InverseCorner corner="top-right" className="bottom-0 left-full" size="1.25rem" />
        <InverseCorner corner="top-left" className="bottom-0 right-full" size="1.25rem" />
        <ol className="flex items-center gap-2 whitespace-nowrap pb-1 text-sm font-medium text-foreground sm:text-base">
          {crumbs.map((crumb, i) => (
            <Fragment key={crumb.label}>
              {i > 0 && (
                <li aria-hidden>
                  <ChevronRight className="size-4 text-foreground/40" />
                </li>
              )}
              <li>
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="rounded transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current="page"
                    className="text-[color-mix(in_oklab,var(--color-secondary),var(--ink)_22%)]"
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            </Fragment>
          ))}
        </ol>
      </nav>
    </section>
  );
}
