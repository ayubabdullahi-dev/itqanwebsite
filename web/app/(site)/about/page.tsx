import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Eye } from "lucide-react";

import SkyBackdrop from "@/components/blog/SkyBackdrop";
import ContactMap from "@/components/contact/ContactMap";
import CtaBand from "@/components/services/CtaBand";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { MILESTONES, STATS, TEAM, VALUES } from "@/lib/about";
import { SERVICE_CATEGORIES } from "@/lib/services";
import teamPhoto from "@/public/images/about/team.jpg";

export const metadata: Metadata = {
  title: "About | Itqaan",
  description:
    "ITQAAN Technology Solutions designs, develops and supports technology that helps organizations grow. Learn who we are and how we work.",
};

const LIME_INK = "text-secondary-ink";

/** Small "● Label" eyebrow used above each section heading. */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-medium text-foreground/70">
      <span aria-hidden className="size-2 rounded-full bg-secondary" />
      {children}
    </p>
  );
}

export default function AboutPage() {
  return (
    <main className="bg-background">
      <RevealOnScroll>
        {/* Hero: big mission statement (Linear style) on our panel background */}
        <section className="relative isolate overflow-hidden px-5 pb-12 pt-16 sm:px-8 sm:pt-24">
          <SkyBackdrop />
          <div className="mx-auto max-w-6xl">
            <span className="inline-flex rounded-full bg-card px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-foreground shadow-sm ring-1 ring-foreground/10">
              About ITQAAN
            </span>
            <h1 className="mt-6 max-w-4xl text-balance text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.04em] text-foreground sm:text-6xl lg:text-7xl">
              Building technology that helps{" "}
              <span className={LIME_INK}>organizations thrive</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-foreground/70 sm:text-xl sm:leading-8">
              ITQAAN Technology Solutions designs, develops and supports the
              software, systems and IT infrastructure that businesses,
              institutions and organizations rely on every day.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-6xl sm:mt-16">
            <Image
              src={teamPhoto}
              alt="Two colleagues celebrating a success at their desk"
              placeholder="blur"
              priority
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="aspect-[16/9] w-full rounded-[2rem] object-cover shadow-[0_30px_70px_-35px_color-mix(in_oklab,var(--ink)_50%,transparent)] sm:aspect-[21/9]"
            />
          </div>
        </section>

        {/* Who we are */}
        <section className="mx-auto max-w-6xl px-5 pt-14 sm:px-8 sm:pt-20">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            <div data-reveal>
              <Eyebrow>Who we are</Eyebrow>
              <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl">
                A technology partner built on <span className={LIME_INK}>excellence</span>
              </h2>
            </div>
            <div className="space-y-5 text-base leading-8 text-foreground/75 sm:text-lg">
              <p data-reveal>
                &ldquo;Itqaan&rdquo; (إتقان) means doing work with mastery and
                care. It&apos;s more than our name; it&apos;s the standard we
                set for every project, from a company website to a complete
                business system.
              </p>
              <p data-reveal>
                Headquartered at Reef Tower in Mogadishu, we bring together
                software development, ICT infrastructure, cloud services and
                IT consultancy under one roof, so our clients have a single
                partner for the technology they depend on.
              </p>
              <p data-reveal>
                We believe the opportunities technology offers have never been
                greater, and we help organizations turn those opportunities
                into practical results.
              </p>
            </div>
          </div>
        </section>

        {/* Mission & vision */}
        <section className="mx-auto grid max-w-6xl gap-5 px-5 pt-16 sm:px-8 sm:pt-24 md:grid-cols-2">
          <article data-reveal className="relative isolate overflow-hidden rounded-[2rem] bg-accent p-8 text-white sm:p-10">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--secondary)_30%,transparent),transparent)] blur-2xl" />
            <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
              <Compass aria-hidden className="size-5" />
            </span>
            <h2 className="mt-6 text-2xl font-semibold sm:text-3xl">Our mission</h2>
            <p className="mt-4 text-base leading-8 text-white/75 sm:text-lg">
              To design, develop and deliver smart technology solutions that
              help organizations grow, operate efficiently and thrive in the
              digital world.
            </p>
          </article>
          <article data-reveal className="rounded-[2rem] bg-muted p-8 sm:p-10">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-secondary">
              <Eye aria-hidden className="size-5" />
            </span>
            <h2 className="mt-6 text-2xl font-semibold text-foreground sm:text-3xl">Our vision</h2>
            <p className="mt-4 text-base leading-8 text-foreground/70 sm:text-lg">
              To be a trusted technology partner known for excellence, helping
              organizations across the region make the most of what technology
              makes possible.
            </p>
          </article>
        </section>

        {/* Values */}
        <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
          <div data-reveal className="max-w-2xl">
            <Eyebrow>Our values</Eyebrow>
            <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl">
              What guides <span className={LIME_INK}>our work</span>
            </h2>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ title, text, icon: Icon }) => (
              <li key={title} data-reveal className="rounded-[1.75rem] bg-card p-7 ring-1 ring-foreground/10">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-foreground/70">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Optional: key numbers (hidden until real figures are added) */}
        {STATS.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
            <ul className="grid gap-5 rounded-[2rem] bg-muted p-8 sm:grid-cols-2 lg:grid-cols-4">
              {STATS.map((s) => (
                <li key={s.label} data-reveal className="text-center">
                  <p className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">{s.value}</p>
                  <p className="mt-2 text-sm text-foreground/65">{s.label}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* What we do */}
        <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div data-reveal className="max-w-2xl">
              <Eyebrow>What we do</Eyebrow>
              <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-5xl">
                One partner for your <span className={LIME_INK}>technology</span>
              </h2>
            </div>
            <Link
              data-reveal
              href="/services"
              className="group inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-foreground ring-1 ring-foreground/15 transition hover:bg-accent hover:text-white"
            >
              Explore all services
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_CATEGORIES.map(({ slug, title, summary, icon: Icon }) => (
              <li key={slug} data-reveal className="flex">
                <Link
                  href={`/services#${slug}`}
                  className="group/svc flex w-full flex-col rounded-[1.75rem] bg-muted p-7 transition-colors duration-500 hover:bg-accent"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-secondary transition-colors duration-500 group-hover/svc:bg-secondary group-hover/svc:text-foreground">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold text-foreground transition-colors duration-500 group-hover/svc:text-white">
                    {title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-foreground/70 transition-colors duration-500 group-hover/svc:text-white/75">
                    {summary}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors duration-500 group-hover/svc:text-secondary">
                    Learn more
                    <ArrowRight aria-hidden className="size-4 transition-transform group-hover/svc:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Optional: our story timeline */}
        {MILESTONES.length > 0 && (
          <section className="mx-auto max-w-3xl px-5 pt-16 sm:px-8 sm:pt-24">
            <div data-reveal>
              <Eyebrow>Our story</Eyebrow>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
                How we got <span className={LIME_INK}>here</span>
              </h2>
            </div>
            <ol className="mt-10 space-y-8 border-l-2 border-foreground/10 pl-8">
              {MILESTONES.map((m) => (
                <li key={m.year + m.title} data-reveal className="relative">
                  <span aria-hidden className="absolute -left-[2.45rem] top-1.5 size-4 rounded-full border-4 border-background bg-secondary ring-1 ring-foreground/10" />
                  <p className="text-sm font-semibold text-primary">{m.year}</p>
                  <h3 className="mt-1 text-lg font-semibold text-foreground">{m.title}</h3>
                  <p className="mt-1 text-[0.95rem] leading-7 text-foreground/70">{m.text}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Optional: team */}
        {TEAM.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
            <div data-reveal>
              <Eyebrow>Our team</Eyebrow>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-5xl">
                The people behind <span className={LIME_INK}>ITQAAN</span>
              </h2>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM.map((p) => (
                <li key={p.name} data-reveal className="rounded-[1.75rem] bg-muted p-7 text-center">
                  <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                    {p.name.charAt(0)}
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">{p.name}</h3>
                  <p className="mt-1 text-sm text-foreground/60">{p.role}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Visit us */}
        <div data-reveal className="px-5 sm:px-8">
          <ContactMap />
        </div>

        <div className="pt-20 sm:pt-28">
          <CtaBand
            title="Let's build something great together"
            text="Tell us about your goals and we'll help you choose the right technology for your organization."
            primary={{ label: "Get in Touch", href: "/contact" }}
            secondary={{ label: "Explore Our Services", href: "/services" }}
          />
        </div>
      </RevealOnScroll>
    </main>
  );
}
