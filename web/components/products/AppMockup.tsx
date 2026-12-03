import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/products";

/**
 * A product screen drawn in code (browser window, sidebar, stats, chart and
 * table), tinted with the product's accent colour. Decorative illustration,
 * not a real screenshot.
 */
export default function AppMockup({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const accent = { "--accent": product.accent } as CSSProperties;
  const Icon = product.icon;
  const bars = [42, 58, 50, 72, 64, 86, 70, 92, 78, 66, 88, 96];

  return (
    <div
      aria-hidden
      style={accent}
      className={cn(
        "overflow-hidden rounded-[1.25rem] bg-white text-left shadow-[0_40px_80px_-40px_rgba(14,27,61,0.55)] ring-1 ring-[#0e1b3d]/10 [container-type:inline-size]",
        className
      )}
    >
      {/* Window bar */}
      <div className="flex items-center gap-[1.2cqw] border-b border-[#0e1b3d]/8 bg-[#f8f9fb] px-[2cqw] py-[1.4cqw]">
        <span className="size-[1.2cqw] min-h-1.5 min-w-1.5 rounded-full bg-[#ff5f57]" />
        <span className="size-[1.2cqw] min-h-1.5 min-w-1.5 rounded-full bg-[#febc2e]" />
        <span className="size-[1.2cqw] min-h-1.5 min-w-1.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto h-[2.6cqw] w-[34%] rounded-full bg-white ring-1 ring-[#0e1b3d]/8" />
      </div>

      <div className="flex aspect-[16/9.5]">
        {/* Sidebar */}
        <div className="flex w-[22%] flex-col gap-[0.6cqw] bg-[var(--accent)] p-[1.8cqw] text-white">
          <div className="mb-[1.4cqw] flex items-center gap-[1cqw]">
            <span className="flex size-[3.4cqw] items-center justify-center rounded-[0.8cqw] bg-white/20">
              <Icon className="size-[60%]" />
            </span>
            <span className="h-[1.1cqw] w-[45%] rounded-full bg-white/60" />
          </div>
          {product.screen.menu.map((item, i) => (
            <span
              key={item}
              className={cn(
                "truncate rounded-[0.7cqw] px-[1.2cqw] py-[0.8cqw] text-[1.45cqw] font-medium",
                i === 0 ? "bg-white/20 text-white" : "text-white/75"
              )}
            >
              {item}
            </span>
          ))}
        </div>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col gap-[2cqw] bg-[#f6f8fc] p-[2.4cqw]">
          <div className="flex items-center justify-between">
            <span className="text-[2cqw] font-semibold text-[#0e1b3d]">{product.screen.menu[0]}</span>
            <span className="h-[2.8cqw] w-[18%] rounded-full bg-white ring-1 ring-[#0e1b3d]/8" />
          </div>

          <div className="grid grid-cols-3 gap-[1.6cqw]">
            {product.screen.stats.map((s) => (
              <div key={s.label} className="rounded-[1cqw] bg-white p-[1.6cqw] ring-1 ring-[#0e1b3d]/6">
                <p className="truncate text-[1.3cqw] text-[#0e1b3d]/55">{s.label}</p>
                <p className="mt-[0.6cqw] text-[2.6cqw] font-semibold leading-none text-[#0e1b3d]">{s.value}</p>
                <span className="mt-[1cqw] block h-[0.6cqw] w-[55%] rounded-full bg-[var(--accent)] opacity-70" />
              </div>
            ))}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-[1.6fr_1fr] gap-[1.6cqw]">
            <div className="flex flex-col rounded-[1cqw] bg-white p-[1.6cqw] ring-1 ring-[#0e1b3d]/6">
              <span className="h-[1cqw] w-[30%] rounded-full bg-[#0e1b3d]/15" />
              <div className="mt-[1.4cqw] flex min-h-0 flex-1 items-end gap-[0.8cqw]">
                {bars.map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-[0.5cqw] bg-[var(--accent)]"
                    style={{ height: `${h}%`, opacity: i === bars.length - 1 ? 1 : 0.35 + (i / bars.length) * 0.45 }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-[1cqw] rounded-[1cqw] bg-white p-[1.6cqw] ring-1 ring-[#0e1b3d]/6">
              <span className="h-[1cqw] w-[45%] rounded-full bg-[#0e1b3d]/15" />
              {[70, 55, 82, 48].map((w, i) => (
                <div key={i} className="flex items-center gap-[1cqw]">
                  <span className="size-[2.4cqw] shrink-0 rounded-full bg-[var(--accent)] opacity-25" />
                  <span className="h-[0.9cqw] rounded-full bg-[#0e1b3d]/12" style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
