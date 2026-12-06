"use client";

import Image from "next/image";

import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

import { useBrandLogos } from "./BrandProvider";

/**
 * The ITQAAN brand logo. When an administrator has uploaded a logo in
 * Brand Identity Settings it is shown (with an optional version for dark
 * backgrounds); otherwise the "I" badge and "Itqaan" wordmark are drawn in
 * code with brand tokens, so they adapt to every colour and theme.
 */

const MARK_SIZES = {
  sm: "size-11 rounded-full text-lg",
  md: "size-10 rounded-xl text-lg",
  lg: "size-11 rounded-2xl text-xl shadow-sm lg:size-12",
} as const;

/** Uploaded logo heights, matching the drawn badge. */
const IMAGE_SIZES = {
  md: "h-10",
  lg: "h-11 lg:h-12",
} as const;

/** The compact "I" badge on its own (also used as the brand avatar). */
export function BrandMark({
  size = "md",
  className,
}: {
  size?: keyof typeof MARK_SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center bg-primary font-display font-bold text-primary-foreground",
        MARK_SIZES[size],
        className
      )}
    >
      {BRAND.markLetter}
    </span>
  );
}

/**
 * Mark + wordmark, or the uploaded logo. Place it inside a link; the full
 * company name is given to screen readers. `wordmarkProps` lets the header
 * attach its collapse hook (drawn logo only).
 */
export default function BrandLogo({
  size = "md",
  className,
  wordmarkClassName,
  wordmarkProps,
}: {
  size?: "md" | "lg";
  className?: string;
  wordmarkClassName?: string;
  wordmarkProps?: React.HTMLAttributes<HTMLSpanElement> & Record<`data-${string}`, string | boolean>;
}) {
  const { logo, logoDark } = useBrandLogos();

  if (logo || logoDark) {
    const light = logo ?? logoDark!;
    const image = (src: typeof light, variant: string) => (
      <Image
        key={src.id}
        src={src.url}
        alt=""
        width={src.width}
        height={src.height}
        // Logos are already resized and compressed by the API.
        unoptimized
        priority={size === "lg"}
        className={cn("w-auto max-w-[13rem] object-contain object-left", IMAGE_SIZES[size], variant)}
      />
    );
    return (
      <span className={cn("flex items-center", className)}>
        {logoDark && logo ? (
          <>
            {image(logo, "dark:hidden")}
            {image(logoDark, "hidden dark:block")}
          </>
        ) : (
          image(light, "")
        )}
        <span className="sr-only">{BRAND.fullName}</span>
      </span>
    );
  }

  return (
    <span className={cn("flex items-center", size === "lg" ? "gap-3" : "gap-2", className)}>
      <BrandMark size={size} />
      <span
        {...wordmarkProps}
        aria-hidden
        className={cn(
          "font-display text-2xl font-bold tracking-tight text-primary",
          size === "lg" && "inline-block overflow-hidden whitespace-nowrap lg:text-[1.7rem]",
          wordmarkClassName
        )}
      >
        {BRAND.name}
      </span>
      <span className="sr-only">{BRAND.fullName}</span>
    </span>
  );
}
