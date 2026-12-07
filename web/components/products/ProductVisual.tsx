import Image from "next/image";

import AppMockup from "@/components/products/AppMockup";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

/**
 * A product's main picture: the screenshot uploaded in Admin → Products if
 * there is one, otherwise the app screen drawn in code.
 */
export default function ProductVisual({
  product,
  className,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  product: Pick<Product, "name" | "icon" | "accent" | "accentForeground" | "screen" | "cover">;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const cover = product.cover;
  if (!cover) return <AppMockup product={product} className={className} />;
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[1.25rem] bg-card shadow-[0_40px_80px_-40px_color-mix(in_oklab,var(--ink)_55%,transparent)] ring-1 ring-foreground/10",
        className
      )}
    >
      <Image
        src={cover.url}
        alt={cover.altText || `${product.name} screen`}
        width={cover.width}
        height={cover.height}
        sizes={sizes}
        priority={priority}
        unoptimized={!cover.optimize}
        placeholder={cover.blurDataUrl ? "blur" : "empty"}
        blurDataURL={cover.blurDataUrl}
        className="h-auto w-full"
      />
    </div>
  );
}
