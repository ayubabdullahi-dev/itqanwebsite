"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type { PartnerCard } from "@/lib/partners";
import { cn } from "@/lib/utils";

export default function Partner({ rows }: { rows: PartnerCard[][] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-partner-track]").forEach((track, index) => {
        gsap.fromTo(
          track,
          { xPercent: index === 0 ? 0 : -50 },
          {
            xPercent: index === 0 ? -50 : 0,
            duration: 34,
            ease: "none",
            repeat: -1,
          }
        );
      });

      gsap.from("[data-partner-card]", {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => context.revert();
  }, [reduceMotion]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        aria-labelledby="partner-heading"
        className="overflow-hidden border-y border-foreground/[0.04] bg-card px-5 py-12 sm:px-8 sm:py-14"
      >
        <div className="mx-auto max-w-7xl">
          <motion.h2
            id="partner-heading"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="text-center text-3xl font-bold tracking-tight sm:text-4xl"
          >
            <span className="text-secondary">Partner</span>{" "}
            <span className="text-foreground/55">brands</span>
          </motion.h2>
          <p className="mt-2 text-center text-base text-foreground/55">Organizations we work with.</p>

          <div className="relative mt-8 space-y-4 py-2 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--secondary)_20%,transparent),transparent_68%)]">
            {rows.map((partners, rowIndex) => {
              const isStatic = reduceMotion;
              const copies = isStatic ? [0] : [0, 1];

              return (
                <div key={rowIndex} className="overflow-hidden">
                  <div
                    data-partner-track
                    className={isStatic ? "flex w-full flex-wrap justify-center gap-4" : "flex w-max"}
                  >
                    {copies.map((copy) => (
                      <ul
                        key={copy}
                        aria-label={copy === 0 ? `Our partners, row ${rowIndex + 1}` : undefined}
                        aria-hidden={copy === 1}
                        className={isStatic ? "flex flex-wrap justify-center gap-4" : "flex shrink-0 gap-4 pr-4"}
                      >
                        {partners.map((partner) => (
                          <li key={`${copy}-${partner.id}`} data-partner-card className="shrink-0">
                            <PartnerCardView partner={partner} />
                          </li>
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

function PartnerCardView({ partner }: { partner: PartnerCard }) {
  const { name, tagline, websiteUrl, logo, logoOptimize } = partner;
  const inner = (
    <div className="flex h-[104px] w-[min(72vw,280px)] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border border-foreground/[0.06] bg-surface-subtle px-5 text-center shadow-[0_8px_24px_-20px_color-mix(in_oklab,var(--ink)_32%,transparent)] sm:w-[280px]">
      {logo ? (
        <>
          <Image
            src={logo.url}
            alt={logo.altText || name}
            width={logo.width}
            height={logo.height}
            unoptimized={!logoOptimize}
            placeholder="blur"
            blurDataURL={logo.blurDataUrl}
            className="max-h-11 w-auto max-w-[12rem] object-contain"
          />
          {tagline ? <span className="text-xs font-medium leading-tight text-foreground/50 sm:text-sm">{tagline}</span> : null}
        </>
      ) : (
        <span className="text-foreground/55">
          <span className="block text-lg font-bold leading-tight tracking-tight sm:text-xl">{name}</span>
          {tagline ? <span className="mt-1 block text-xs font-medium leading-tight sm:text-sm">{tagline}</span> : null}
        </span>
      )}
    </div>
  );

  if (!websiteUrl) return inner;

  return (
    <a
      href={websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("block rounded-2xl outline-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary", "hover:-translate-y-0.5 motion-reduce:transform-none")}
    >
      <span className="sr-only">{name}</span>
      {inner}
    </a>
  );
}