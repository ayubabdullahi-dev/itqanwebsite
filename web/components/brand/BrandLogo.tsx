import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

/**
 * The ITQAAN brand mark: the "I" badge and the "Itqaan" wordmark, drawn in
 * code with brand tokens so they adapt to every colour and theme.
 *
 * This is the single source for the logo. When Brand Identity Settings
 * (Phase 5) allows uploading logo images, they will be rendered here, with
 * this drawn mark kept as the fallback.
 */

const MARK_SIZES = {
  sm: "size-11 rounded-full text-lg",
  md: "size-10 rounded-xl text-lg",
  lg: "size-11 rounded-2xl text-xl shadow-sm lg:size-12",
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
 * Mark + wordmark. Place it inside a link; the full company name is given to
 * screen readers. `wordmarkProps` lets the header attach its collapse hook.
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
