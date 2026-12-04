import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import AppMockup from "@/components/products/AppMockup";
import CtaBand from "@/components/services/CtaBand";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import SampleBadge from "@/components/products/SampleBadge";
import { cn } from "@/lib/utils";
import { PRODUCTS } from "@/lib/products";

export const metadata: Metadata = {
  title: "Products | Itqaan",
  description: "Ready-to-use systems from ITQAAN for education, healthcare, retail and more.",
};

const LIME_INK = "text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_18%)]";

export default function ProductsPage() {
  return (
    <main className="overflow-x-clip bg-white">
      <RevealOnScroll>
        <section className="relative isolate px-5 pb-12 pt-16 text-center sm:px-8 sm:pt-20">
          <SkyBackdrop />
          <span className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0e1b3d] shadow-sm ring-1 ring-[#0e1b3d]/10">
            Our Products
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl text-balance text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.04em] text-[#0e1b3d] sm:text-6xl lg:text-7xl">
            Ready-made systems, built for <span className={LIME_INK}>how you work</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#0e1b3d]/70 sm:text-xl sm:leading-8">
            Proven software for schools, clinics, shops and more, set up for
            your organization and supported by our team.
          </p>
        </section>

        {/* Alternating product rows */}
        <div className="mx-auto max-w-6xl space-y-20 px-5 pb-8 pt-8 sm:space-y-28 sm:px-8 sm:pt-12">
          {PRODUCTS.map((product, i) => {
            const Icon = product.icon;
            const flip = i % 2 === 1;
            return (
              <article
                key={product.slug}
                className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
              >
                <div data-reveal className={cn("relative", flip && "lg:order-2")}>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-[-8%] -z-10 rounded-[3rem] opacity-25 blur-3xl"
                    style={{ background: `radial-gradient(closest-side, ${product.accent}, transparent)` }}
                  />
                  <AppMockup product={product} />
                </div>

                <div data-reveal className={flip ? "lg:order-1" : undefined}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold text-white"
                      style={{ backgroundColor: product.accent }}
                    >
                      <Icon aria-hidden className="size-3.5" />
                      {product.category}
                    </span>
                    {product.sample && <SampleBadge />}
                  </div>
                  <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[#0e1b3d] sm:text-[2.6rem]">
                    {product.name}
                  </h2>
                  <p className="mt-4 text-lg leading-8 sm:text-xl">
                    <span className="font-medium text-[#0e1b3d]">{product.tagline[0]}</span>{" "}
                    <span className="text-[#0e1b3d]/55">{product.tagline[1]}</span>
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {product.sectors.map((s) => (
                      <li key={s} className="rounded-full bg-[#f3f5f9] px-3 py-1 text-sm text-[#0e1b3d]/70">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      href={`/products/${product.slug}`}
                      className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#0e1b3d] px-6 text-sm font-semibold text-white transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      View product
                      <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                      href="/contact"
                      className="inline-flex h-12 items-center rounded-full px-6 text-sm font-semibold text-[#0e1b3d] ring-1 ring-[#0e1b3d]/15 transition hover:ring-[#0e1b3d]/40"
                    >
                      Request a demo
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pt-20 sm:pt-28">
          <CtaBand
            title="Need something tailored?"
            text="If none of our products is quite right, we can adapt one or build a system around how your organization works."
            primary={{ label: "Request a Demo", href: "/contact" }}
            secondary={{ label: "Custom Software", href: "/services/custom-software" }}
          />
        </div>
      </RevealOnScroll>
    </main>
  );
}

