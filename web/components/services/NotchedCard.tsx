import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Rounded card with a notched bottom-right corner that holds the action pill.
 * The notch is page-coloured (white), and two small "inverse corner" pieces
 * round the card where it meets the notch. Non-featured cards turn navy on
 * hover, like the featured one. Only place it on a white background.
 */
export default function NotchedCard({
  title,
  description,
  icon: Icon,
  href,
  featured = false,
  cta = "Learn More",
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  featured?: boolean;
  cta?: string;
}) {
  return (
    <article
      className={cn(
        "group/card relative flex w-full flex-col rounded-[1.75rem] p-6 pb-24 transition-colors duration-500 sm:p-7 sm:pb-24",
        featured
          ? "bg-[#0e1b3d] text-white"
          : "bg-[#f3f5f9] text-[#0e1b3d] hover:bg-[#0e1b3d] hover:text-white"
      )}
    >
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-2xl transition-colors duration-500",
          featured
            ? "bg-secondary text-[#0e1b3d]"
            : "bg-[#0e1b3d] text-secondary group-hover/card:bg-secondary group-hover/card:text-[#0e1b3d]"
        )}
      >
        <Icon
          aria-hidden
          className="size-5 transition-transform duration-500 group-hover/card:rotate-[-8deg] group-hover/card:scale-110 motion-reduce:transition-none"
          strokeWidth={2}
        />
      </span>

      <h3 className="mt-8 text-xl font-semibold tracking-tight sm:text-[1.35rem]">
        {title}
      </h3>
      <p
        className={cn(
          "mt-3 text-[0.95rem] leading-7 transition-colors duration-500",
          featured
            ? "text-white/75"
            : "text-[#0e1b3d]/70 group-hover/card:text-white/75"
        )}
      >
        {description}
      </p>

      {/* Notch holding the pill */}
      <div className="absolute bottom-0 right-0 rounded-tl-[1.5rem] bg-white pl-2.5 pt-2.5">
        <InverseCorner corner="top-left" className="bottom-full right-0" />
        <InverseCorner corner="top-left" className="bottom-0 right-full" />
        <Link
          href={href}
          aria-label={`${cta}: ${title}`}
          className={cn(
            "group/pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            featured
              ? "bg-secondary text-[#0e1b3d] hover:bg-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_10%)]"
              : "bg-white text-[#0e1b3d] ring-1 ring-[#0e1b3d]/12 group-hover/card:bg-secondary group-hover/card:ring-secondary"
          )}
        >
          {cta}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover/card:translate-x-0.5 group-hover/pill:translate-x-1"
          />
        </Link>
      </div>
    </article>
  );
}

/**
 * A white square with a quarter circle bitten out of one corner, which
 * rounds whatever sits next to a notch (cards, the page banner).
 */
export function InverseCorner({
  corner,
  className,
  size = "1.5rem",
}: {
  corner: "top-left" | "top-right";
  className: string;
  size?: string;
}) {
  const at = corner === "top-left" ? "0 0" : "100% 0";
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute", className)}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at ${at}, transparent ${size}, white calc(${size} + 0.5px))`,
      }}
    />
  );
}
