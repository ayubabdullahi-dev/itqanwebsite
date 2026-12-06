"use client";

import { useId, useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { FaqGroup } from "@/lib/faqs";

/**
 * Search box + topic tabs + grouped accordion (Supabase style).
 * Filtering happens instantly in the browser.
 */
export default function FaqExplorer({ groups }: { groups: FaqGroup[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>("all");
  const inputId = useId();

  const visible = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return groups
      .filter((g) => topic === "all" || g.slug === topic)
      .map((g) => ({
        ...g,
        faqs: g.faqs.filter((f) => {
          const text = `${f.question} ${f.answer}`.toLowerCase();
          return words.every((w) => text.includes(w));
        }),
      }))
      .filter((g) => g.faqs.length > 0);
  }, [groups, query, topic]);

  const total = visible.reduce((n, g) => n + g.faqs.length, 0);
  const filtering = query.trim() !== "" || topic !== "all";

  return (
    <div>
      {/* Search */}
      <div className="mx-auto max-w-2xl">
        <label htmlFor={inputId} className="sr-only">
          Search frequently asked questions
        </label>
        <div className="flex items-center gap-3 rounded-2xl bg-card px-5 py-4 shadow-[0_20px_50px_-25px_color-mix(in_oklab,var(--ink)_35%,transparent)] ring-1 ring-foreground/10 focus-within:ring-2 focus-within:ring-primary">
          <Search aria-hidden className="size-5 shrink-0 text-foreground/45" />
          <input
            id={inputId}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions, e.g. hosting"
            autoComplete="off"
            className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-foreground/40 sm:text-lg"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="rounded-full p-1 text-foreground/50 transition hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Topic tabs */}
      <div
        role="group"
        aria-label="Filter by topic"
        className="mt-6 flex flex-wrap justify-center gap-2"
      >
        {[{ slug: "all", title: "All" }, ...groups].map((g) => {
          const active = topic === g.slug;
          return (
            <button
              key={g.slug}
              type="button"
              aria-pressed={active}
              onClick={() => setTopic(g.slug)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                active
                  ? "bg-accent text-white"
                  : "bg-card text-foreground/75 ring-1 ring-foreground/10 hover:text-foreground hover:ring-foreground/25"
              )}
            >
              {g.title}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {filtering ? `${total} questions found` : ""}
      </p>

      {/* Questions */}
      <div className="mx-auto mt-14 max-w-3xl space-y-12">
        {visible.length === 0 && (
          <p className="rounded-2xl bg-surface-subtle px-6 py-8 text-center text-foreground/70">
            No questions match &ldquo;{query}&rdquo;. Try another word, or ask
            us directly below.
          </p>
        )}
        {visible.map((group) => (
          <section key={group.slug} aria-labelledby={`faq-${group.slug}`}>
            <h2
              id={`faq-${group.slug}`}
              className="text-sm font-semibold uppercase tracking-[0.16em] text-primary"
            >
              {group.title}
            </h2>
            <div className="mt-3 border-t border-foreground/10">
              {group.faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group/faq border-b border-foreground/10"
                  // Searching opens matching answers so the match is visible.
                  open={query.trim() !== "" ? true : undefined}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-base font-semibold text-foreground transition hover:text-primary focus-visible:outline-2 focus-visible:outline-primary sm:text-lg [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted transition duration-300 group-open/faq:rotate-45 group-open/faq:bg-secondary">
                      <Plus aria-hidden className="size-4" />
                    </span>
                  </summary>
                  <p className="pb-6 pr-12 text-[0.98rem] leading-7 text-foreground/70 animate-in fade-in slide-in-from-top-1 duration-300 motion-reduce:animate-none">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
