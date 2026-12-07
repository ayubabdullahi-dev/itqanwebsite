import type { CSSProperties } from "react";

import type { SnippetKind } from "@itqaan/shared";

/**
 * Small UI fragments drawn in code, shown beside each product feature
 * (Stripe-style split cards). Decorative only.
 */
export default function FeatureSnippet({ kind, accent, accentForeground }: { kind: SnippetKind; accent: string; accentForeground: string }) {
  const style = { "--product-accent": accent, "--product-accent-foreground": accentForeground } as CSSProperties;
  return (
    <div aria-hidden style={style} className="theme-light w-full max-w-sm rounded-2xl bg-card p-5 shadow-[0_24px_50px_-30px_color-mix(in_oklab,var(--ink)_45%,transparent)] ring-1 ring-foreground/8">
      {kind === "chart" && <Chart />}
      {kind === "list" && <List />}
      {kind === "calendar" && <Calendar />}
      {kind === "receipt" && <ReceiptCard />}
      {kind === "people" && <People />}
      {kind === "stock" && <Stock />}
    </div>
  );
}

const Line = ({ w, dim = false }: { w: string; dim?: boolean }) => (
  <span className={`block h-2 rounded-full ${dim ? "bg-foreground/10" : "bg-foreground/20"}`} style={{ width: w }} />
);

function Chart() {
  const bars = [35, 52, 44, 68, 58, 80, 92];
  return (
    <>
      <div className="flex items-center justify-between">
        <Line w="40%" />
        <span className="rounded-full bg-[var(--product-accent)]/15 px-2 py-0.5 text-[0.65rem] font-semibold text-[var(--product-accent)]">+12%</span>
      </div>
      <div className="mt-5 flex h-28 items-end gap-2">
        {bars.map((h, i) => (
          <span key={i} className="flex-1 rounded-t-md bg-[var(--product-accent)]" style={{ height: `${h}%`, opacity: 0.35 + i * 0.1 }} />
        ))}
      </div>
    </>
  );
}

function List() {
  return (
    <div className="space-y-3">
      {[78, 64, 86, 58].map((w, i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl bg-surface-subtle p-3">
          <span className="size-8 shrink-0 rounded-lg bg-[var(--product-accent)]" style={{ opacity: 0.3 + i * 0.2 }} />
          <div className="flex-1 space-y-1.5">
            <Line w={`${w}%`} />
            <Line w={`${w - 25}%`} dim />
          </div>
        </div>
      ))}
    </div>
  );
}

function Calendar() {
  const marked = new Set([3, 8, 9, 15, 17, 22, 24]);
  return (
    <>
      <div className="flex items-center justify-between">
        <Line w="35%" />
        <Line w="18%" dim />
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className={`flex aspect-square items-center justify-center rounded-md text-[0.6rem] font-semibold ${
              marked.has(i) ? "bg-[var(--product-accent)] text-[var(--product-accent-foreground)]" : "bg-surface-subtle text-foreground/45"
            }`}
          >
            {i + 1}
          </span>
        ))}
      </div>
    </>
  );
}

function ReceiptCard() {
  return (
    <>
      <div className="flex items-center justify-between">
        <Line w="38%" />
        <span className="rounded-full bg-[var(--product-accent)] px-2.5 py-0.5 text-[0.65rem] font-semibold text-[var(--product-accent-foreground)]">Paid</span>
      </div>
      <div className="mt-5 space-y-3 border-b border-dashed border-foreground/15 pb-4">
        {[60, 48, 70].map((w, i) => (
          <div key={i} className="flex items-center justify-between">
            <Line w={`${w}%`} dim />
            <Line w="14%" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <Line w="22%" />
        <span className="h-3 w-20 rounded-full bg-[var(--product-accent)]" />
      </div>
    </>
  );
}

function People() {
  return (
    <>
      <Line w="40%" />
      <div className="mt-4 grid grid-cols-3 gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex flex-col items-center gap-2 rounded-xl bg-surface-subtle p-3">
            <span className="size-9 rounded-full bg-[var(--product-accent)]" style={{ opacity: 0.3 + (i % 3) * 0.25 }} />
            <Line w="70%" dim />
          </div>
        ))}
      </div>
    </>
  );
}

function Stock() {
  return (
    <div className="space-y-4">
      {[
        [82, false],
        [46, false],
        [14, true],
        [64, false],
      ].map(([level, low], i) => (
        <div key={i}>
          <div className="mb-1.5 flex items-center justify-between">
            <Line w="40%" />
            {low ? (
              <span className="rounded-full bg-[#ff5f57]/15 px-2 py-0.5 text-[0.6rem] font-semibold text-[#d93a32]">Low</span>
            ) : (
              <Line w="12%" dim />
            )}
          </div>
          <span className="block h-2.5 overflow-hidden rounded-full bg-muted">
            <span
              className={`block h-full rounded-full ${low ? "bg-[#ff5f57]" : "bg-[var(--product-accent)]"}`}
              style={{ width: `${level}%` }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
