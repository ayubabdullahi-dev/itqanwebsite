import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

const LIME_INK = "text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_18%)]";

/**
 * Homepage section intro, matching "What We Do": lime-dot eyebrow, heading
 * with a lime highlight on the left, short paragraph on the right.
 */
export function SectionIntro({
  id,
  eyebrow,
  title,
  highlight,
  text,
}: {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  text: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
      <div>
        <p data-reveal className="flex items-center gap-2 text-sm font-medium text-[#0e1b3d]/70">
          <span aria-hidden className="size-2 rounded-full bg-secondary" />
          {eyebrow}
        </p>
        <h2
          id={id}
          data-reveal
          className="mt-4 text-balance text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0e1b3d] sm:text-5xl lg:text-[3.4rem]"
        >
          {title} <span className={LIME_INK}>{highlight}</span>
        </h2>
      </div>
      <p
        data-reveal
        className="max-w-xl text-base leading-7 text-[#0e1b3d]/70 sm:text-lg sm:leading-8 lg:pb-2"
      >
        {text}
      </p>
    </div>
  );
}

/** Outline pill button, the same as "Explore All Services". */
export function SectionButton({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div data-reveal className={cn("mt-12 flex justify-center sm:mt-14", className)}>
      <Link
        href={href}
        className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-[#0e1b3d]/15 bg-white px-7 text-base font-semibold text-[#0e1b3d] transition hover:border-[#0e1b3d] hover:bg-[#0e1b3d] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        {children}
        <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
