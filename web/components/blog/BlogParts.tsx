import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import { cn } from "@/lib/utils";
import { CATEGORY_STYLES, formatDate, type Category, type Post } from "@/lib/blog";

export function CategoryPill({
  category,
  className,
}: {
  category: Category | "Featured" | "Must read";
  className?: string;
}) {
  const style =
    category === "Featured"
      ? "bg-secondary text-[#0e1b3d]"
      : category === "Must read"
        ? "bg-[#0e1b3d] text-white"
        : CATEGORY_STYLES[category];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide",
        style,
        className
      )}
    >
      {category}
    </span>
  );
}

/** Author line. Uses the ITQAAN "I" badge instead of a stock portrait. */
export function Author({ post, light = false }: { post: Post; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white ring-2 ring-white">
        I
      </span>
      <span className="text-left leading-tight">
        <span className={cn("block font-semibold", light ? "text-white" : "text-[#0e1b3d]")}>
          {post.author.name}
        </span>
        <span className={cn("mt-0.5 block text-sm", light ? "text-white/70" : "text-[#0e1b3d]/60")}>
          {post.author.role} · {formatDate(post.date)}
        </span>
      </span>
    </div>
  );
}

/** Grid card: photo on top, title on the left and the category pill on the right. */
export function PostCard({ post }: { post: Post }) {
  return (
    <article data-reveal className="group/post">
      <Link
        href={`/blog/${post.slug}`}
        className="block rounded-[1.5rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <div className="overflow-hidden rounded-[1.5rem] bg-[#e9eef6]">
          <Image
            src={post.cover}
            alt={post.coverAlt}
            placeholder="blur"
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover/post:scale-105 motion-reduce:transition-none"
          />
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold leading-snug tracking-tight text-[#0e1b3d] transition group-hover/post:text-primary sm:text-xl">
            {post.title}
          </h3>
          <CategoryPill category={post.category} className="mt-1" />
        </div>
        <p className="mt-2 text-sm text-[#0e1b3d]/55">{formatDate(post.date)}</p>
      </Link>
    </article>
  );
}

/** "Ready to get started" closing band on the ITQAAN panel background. */
export function BlogCta() {
  return (
    <section className="relative isolate overflow-hidden px-5 py-24 text-center sm:py-32">
      <SkyBackdrop rising />
      <div data-reveal className="mx-auto max-w-3xl">
        <h2 className="text-balance text-4xl font-semibold tracking-[-0.035em] text-[#0e1b3d] sm:text-6xl">
          Ready to get started?
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base text-[#0e1b3d]/70 sm:text-lg">
          Tell us about your project and we&apos;ll help you choose the right
          technology for your organization.
        </p>
        <Link
          href="/contact"
          className="group mt-9 inline-flex h-14 items-center gap-2.5 rounded-full bg-[#0e1b3d] px-8 text-lg font-semibold text-white shadow-lg shadow-[#0e1b3d]/20 transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Let&apos;s Talk
          <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
