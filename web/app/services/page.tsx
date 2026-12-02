import type { Metadata } from "next";
import { Handshake, ShieldCheck, Target } from "lucide-react";

import CtaBand from "@/components/services/CtaBand";
import NotchedCard from "@/components/services/NotchedCard";
import PageBanner from "@/components/services/PageBanner";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { SERVICE_CATEGORIES } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services | Itqaan",
  description:
    "Software development, ICT solutions, cloud and infrastructure, and IT consultancy and support from ITQAAN Technology Solutions.",
};

const LIME_INK = "text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_18%)]";

const VALUES = [
  {
    icon: Target,
    title: "Built around your goals",
    text: "We start with what you want to achieve, then choose the technology to match.",
  },
  {
    icon: ShieldCheck,
    title: "Secure and reliable",
    text: "Security, backups and quality checks are part of every project from day one.",
  },
  {
    icon: Handshake,
    title: "Support that stays",
    text: "We're here after launch to maintain, improve and answer questions.",
  },
];

export default function ServicesPage() {
  return (
    <main className="bg-white">
      <PageBanner
        title={
          <>
            Our Digital <span className="text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_18%)]">Services</span>
          </>
        }
        description="Technology services that help businesses, institutions and organizations grow, operate efficiently and thrive."
        crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />

      <RevealOnScroll>
        {/* Intro */}
        <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 sm:pt-24 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
            <div data-reveal>
              <p className="flex items-center gap-2 text-sm font-medium text-[#0e1b3d]/70">
                <span aria-hidden className="size-2 rounded-full bg-secondary" />
                Service Overview
              </p>
              <h2 className="mt-4 text-balance text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0e1b3d] sm:text-5xl">
                Everything your organization needs to{" "}
                <span className={LIME_INK}>go digital</span>
              </h2>
            </div>
            <p
              data-reveal
              className="max-w-xl text-base leading-7 text-[#0e1b3d]/70 sm:text-lg sm:leading-8 lg:pb-2"
            >
              Whether you need a website, a business system, a reliable network
              or someone to keep your IT running, our team plans, builds and
              supports it with you.
            </p>
          </div>

          <ul className="mt-12 grid gap-4 sm:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                data-reveal
                className="flex gap-4 rounded-[1.5rem] bg-[#f3f5f9] p-6"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#0e1b3d] text-secondary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-[#0e1b3d]">{title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#0e1b3d]/70">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* One block per category */}
        {SERVICE_CATEGORIES.map((category, index) => (
          <section
            key={category.slug}
            id={category.slug}
            aria-labelledby={`${category.slug}-heading`}
            className="mx-auto max-w-7xl scroll-mt-28 px-5 pt-20 sm:px-8 sm:pt-28 lg:px-10"
          >
            <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
              <div data-reveal>
                <p className="flex items-center gap-2 text-sm font-medium text-[#0e1b3d]/70">
                  <span aria-hidden className="text-[#0e1b3d]/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden className="h-px w-6 bg-[#0e1b3d]/25" />
                  {category.title}
                </p>
                <h2
                  id={`${category.slug}-heading`}
                  className="mt-4 text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-[#0e1b3d] sm:text-[2.6rem]"
                >
                  {category.title}
                </h2>
              </div>
              <p
                data-reveal
                className="max-w-xl text-base leading-7 text-[#0e1b3d]/70 sm:text-lg sm:leading-8 lg:pb-1"
              >
                {category.description}
              </p>
            </div>

            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {category.services.map((service, i) => (
                <li key={service.slug} data-reveal className="flex">
                  <NotchedCard
                    title={service.title}
                    description={service.summary}
                    icon={service.icon}
                    href={`/services/${service.slug}`}
                    featured={i === 0}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <div className="pt-20 sm:pt-28">
          <CtaBand secondary={null} />
        </div>
      </RevealOnScroll>
    </main>
  );
}
