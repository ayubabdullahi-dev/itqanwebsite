import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, FileText } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import HelpContact from "@/components/help/HelpContact";
import HelpSearch from "@/components/help/HelpSearch";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { HELP_COLLECTIONS, POPULAR, SEARCH_INDEX, getArticle } from "@/lib/help";

export const metadata: Metadata = {
  title: "Help Center | Itqaan",
  description:
    "Guides and answers for ITQAAN clients: websites and hosting, domains and email, software, billing and security.",
};

export default function HelpCenterPage() {
  const popular = POPULAR.map(getArticle).filter((a) => a !== null);

  return (
    <main className="bg-white">
      <RevealOnScroll>
        {/* Panel banner with search */}
        <section className="relative isolate px-5 pb-16 pt-16 text-center sm:px-8 sm:pb-20 sm:pt-20">
          <SkyBackdrop />
          <span className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0e1b3d] shadow-sm ring-1 ring-[#0e1b3d]/10">
            Help Center
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.04em] text-[#0e1b3d] sm:text-6xl">
            How can we help?
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#0e1b3d]/70 sm:text-lg">
            Guides and answers for your websites, email, software and IT
            services with ITQAAN.
          </p>
          <div className="mt-9">
            <HelpSearch index={SEARCH_INDEX} />
          </div>
        </section>

        {/* Topic collections */}
        <section aria-labelledby="topics-heading" className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-10">
          <h2 id="topics-heading" data-reveal className="text-2xl font-semibold tracking-[-0.03em] text-[#0e1b3d] sm:text-3xl">
            Browse by topic
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HELP_COLLECTIONS.map(({ slug, title, description, icon: Icon, articles }) => (
              <li key={slug} data-reveal className="flex">
                <Link
                  href={`#${slug}`}
                  className="group/topic flex w-full flex-col rounded-[1.5rem] bg-white p-6 ring-1 ring-[#0e1b3d]/10 transition hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-30px_rgba(14,27,61,0.4)] hover:ring-[#0e1b3d]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[#0e1b3d] text-secondary transition-colors group-hover/topic:bg-secondary group-hover/topic:text-[#0e1b3d]">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span className="mt-5 text-lg font-semibold text-[#0e1b3d]">{title}</span>
                  <span className="mt-1.5 flex-1 text-sm leading-6 text-[#0e1b3d]/65">{description}</span>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    {articles.length} articles
                    <ArrowRight aria-hidden className="size-4 transition-transform group-hover/topic:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Popular articles */}
        <section aria-labelledby="popular-heading" className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20">
          <h2 id="popular-heading" data-reveal className="text-2xl font-semibold tracking-[-0.03em] text-[#0e1b3d] sm:text-3xl">
            Popular articles
          </h2>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {popular.map((a) => (
              <li key={a.slug} data-reveal className="border-b border-[#0e1b3d]/8">
                <ArticleLink slug={a.slug} title={a.title} />
              </li>
            ))}
          </ul>
        </section>

        {/* Every collection with its articles */}
        <div className="mx-auto max-w-6xl space-y-14 px-5 pt-16 sm:px-8 sm:pt-20">
          {HELP_COLLECTIONS.map(({ slug, title, description, icon: Icon, articles }) => (
            <section key={slug} id={slug} aria-labelledby={`${slug}-heading`} className="scroll-mt-32">
              <div data-reveal className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f3f5f9] text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <h2 id={`${slug}-heading`} className="text-xl font-semibold text-[#0e1b3d] sm:text-2xl">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm text-[#0e1b3d]/60">{description}</p>
                </div>
              </div>
              <ul data-reveal className="mt-5 grid gap-x-8 rounded-[1.5rem] bg-[#f8f9fb] px-5 py-2 sm:grid-cols-2 sm:px-6">
                {articles.map((a) => (
                  <li key={a.slug} className="border-b border-[#0e1b3d]/8 last:border-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-0">
                    <ArticleLink slug={a.slug} title={a.title} summary={a.summary} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
          <HelpContact />
        </div>
      </RevealOnScroll>
    </main>
  );
}

function ArticleLink({ slug, title, summary }: { slug: string; title: string; summary?: string }) {
  return (
    <Link
      href={`/help-center/${slug}`}
      className="group/art flex items-start gap-3 py-4 transition focus-visible:outline-2 focus-visible:outline-primary"
    >
      <FileText aria-hidden className="mt-0.5 size-5 shrink-0 text-[#0e1b3d]/35 transition group-hover/art:text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-[#0e1b3d] transition group-hover/art:text-primary">
          {title}
        </span>
        {summary && <span className="mt-0.5 block text-sm text-[#0e1b3d]/55">{summary}</span>}
      </span>
      <ChevronRight aria-hidden className="mt-0.5 size-4 shrink-0 text-[#0e1b3d]/30 transition group-hover/art:translate-x-0.5 group-hover/art:text-primary" />
    </Link>
  );
}
