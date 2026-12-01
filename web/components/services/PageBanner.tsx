import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { InverseCorner } from "@/components/services/NotchedCard";

type Crumb = { label: string; href?: string };

/** Fixed star positions (server-rendered, so no hydration mismatch). */
const STARS = [
  [6, 18], [14, 62], [22, 30], [31, 74], [38, 12], [47, 48], [55, 22],
  [63, 66], [71, 16], [78, 52], [86, 28], [93, 70], [10, 44], [68, 40],
  [42, 82], [89, 10], [26, 54], [58, 84],
];

/**
 * Navy night-sky banner for inner pages, with the breadcrumb sitting in a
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
    <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#0a1433_0%,#13235a_55%,#2c418f_100%)] pb-24 pt-20 text-center text-white sm:pb-28 sm:pt-24">
      {/* Glows and stars */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 -top-24 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(169,207,56,0.22),transparent)] blur-2xl" />
        <div className="absolute -right-24 top-10 size-[26rem] rounded-full bg-[radial-gradient(closest-side,rgba(66,90,168,0.55),transparent)] blur-2xl" />
        {STARS.map(([x, y], i) => (
          <span
            key={i}
            className="absolute size-0.5 rounded-full bg-white/70"
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        ))}
      </div>

      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <h1 className="text-balance text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
            {description}
          </p>
        )}
      </div>

      {/* Breadcrumb in a notch at the bottom */}
      <nav
        aria-label="Breadcrumb"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-[1.5rem] bg-white px-6 pt-3 sm:px-8"
      >
        <InverseCorner corner="top-right" className="bottom-0 left-full" size="1.25rem" />
        <InverseCorner corner="top-left" className="bottom-0 right-full" size="1.25rem" />
        <ol className="flex items-center gap-2 whitespace-nowrap pb-1 text-sm font-medium text-[#0e1b3d] sm:text-base">
          {crumbs.map((crumb, i) => (
            <Fragment key={crumb.label}>
              {i > 0 && (
                <li aria-hidden>
                  <ChevronRight className="size-4 text-[#0e1b3d]/40" />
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
                    className="text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_22%)]"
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
