import { cn } from "@/lib/utils";

/** Faint dot positions (server-rendered, so no hydration mismatch). */
const DOTS = [
  [6, 18], [14, 62], [22, 30], [31, 74], [38, 12], [47, 48], [55, 22],
  [63, 66], [71, 16], [78, 52], [86, 28], [93, 70], [10, 44], [68, 40],
  [42, 82], [89, 10], [26, 54], [58, 84],
];

/**
 * ITQAAN panel background, the same as the service page banners: 98% white
 * with a 2% navy tint, faint dots and a thin green glow in the centre.
 * Decorative only; place it inside a `relative isolate` section.
 */
export default function SkyBackdrop({
  className,
  rising = false,
}: {
  className?: string;
  /** Glow sits lower, for closing sections. */
  rising?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-surface-subtle",
        className
      )}
    >
      {/* Thin green glow, centred */}
      <div
        className={cn(
          "absolute left-1/2 h-[24rem] w-[min(56rem,100%)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_20%,transparent),transparent)] blur-2xl",
          rising ? "top-1/2 -translate-y-1/2" : "top-[8rem]"
        )}
      />
      {DOTS.map(([x, y], i) => (
        <span
          key={i}
          className="absolute size-0.5 rounded-full bg-foreground/20"
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      ))}
    </div>
  );
}
