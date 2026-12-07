import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { BrandMark } from "@/components/brand/BrandLogo";
import SkyBackdrop from "@/components/blog/SkyBackdrop";
import { cn } from "@/lib/utils";
import { formatDate, type Post, type PostCategory } from "@/lib/blog";

/** Category pill in the category's colour (set in Admin → Blog categories), or a fixed "Featured" / "Must read" label. */
export function CategoryPill({
  category,
  className,
}: {
  category: PostCategory | null | "Featured" | "Must read";
  className?: string;
}) {
  if (!category) return null;
  const fixed = typeof category === "string";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide",
        category === "Featured" && "bg-secondary text-secondary-foreground",
        category === "Must read" && "bg-accent text-accent-foreground",
        className
      )}
      style={fixed ? undefined : { backgroundColor: category.color, color: category.foreground }}
    >
      {fixed ? category : category.name}
    </span>
  );
}

/** A post's cover photo (from the media library). */
export function PostCover({ post, className, sizes, priority = false }: { post: Post; className?: string; sizes: string; priority?: boolean }) {
  if (!post.cover) return <div className={cn("bg-muted", className)} />;
  return (
    <Image
      src={post.cover.url}
      alt={post.cover.altText}
      width={post.cover.width}
      height={post.cover.height}
      placeholder={post.cover.blurDataUrl ? "blur" : "empty"}
      blurDataURL={post.cover.blurDataUrl}
      unoptimized={!post.cover.optimize}
      priority={priority}
      sizes={sizes}
      className={className}
    />
  );
}

/** Author line. Uses the ITQAAN "I" badge instead of a stock portrait. */
export function Author({ post, light = false }: { post: Post; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark size="sm" className="ring-2 ring-background" />
      <span className="text-left leading-tight">
        <span className={cn("block font-semibold", light ? "text-white" : "text-foreground")}>
          {post.author.name}
        </span>
        <span className={cn("mt-0.5 block text-sm", light ? "text-white/70" : "text-foreground/60")}>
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
        <div className="overflow-hidden rounded-[1.5rem] bg-muted">
          <PostCover
            post={post}
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover/post:scale-105 motion-reduce:transition-none"
          />
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground transition group-hover/post:text-primary sm:text-xl">
            {post.title}
          </h3>
          <CategoryPill category={post.category} className="mt-1" />
        </div>
        <p className="mt-2 text-sm text-foreground/55">{formatDate(post.date)}</p>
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
        <h2 className="text-balance text-4xl font-semibold tracking-[-0.035em] text-foreground sm:text-6xl">
          Ready to get started?
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base text-foreground/70 sm:text-lg">
          Tell us about your project and we&apos;ll help you choose the right
          technology for your organization.
        </p>
        <Link
          href="/contact"
          className="group mt-9 inline-flex h-14 items-center gap-2.5 rounded-full bg-accent px-8 text-lg font-semibold text-white shadow-lg shadow-ink/20 transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Let&apos;s Talk
          <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
