"use client";

import { useEffect, useRef } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Partner = {
  name: string;
  detail?: string;
};

const PARTNER_ROWS: Partner[][] = [
  [
    { name: "Studio One", detail: "Digital services" },
    { name: "Cloud Systems", detail: "Infrastructure & hosting" },
    { name: "Digital Works", detail: "Software solutions" },
    { name: "Code Lab", detail: "Products & platforms" },
  ],
  [
    { name: "Data Network", detail: "Insights & analytics" },
    { name: "Bright Systems", detail: "Business technology" },
    { name: "Tech Collective", detail: "Support & consultancy" },
    { name: "Innovation Hub", detail: "Ideas into action" },
  ],
];

export default function Partner() {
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
          <p className="mt-2 text-center text-base text-foreground/55">
            Sample names for design preview.
          </p>

          <div className="relative mt-8 space-y-4 py-2 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--secondary)_20%,transparent),transparent_68%)]">
            {PARTNER_ROWS.map((partners, rowIndex) => {
              const isStatic = reduceMotion;
              const copies = isStatic ? [0] : [0, 1];

              return (
                <div key={rowIndex} className="overflow-hidden">
                  <div
                    data-partner-track
                    className={
                      isStatic
                        ? "flex w-full flex-wrap justify-center gap-4"
                        : "flex w-max"
                    }
                  >
                    {copies.map((copy) => (
                      <ul
                        key={copy}
                        aria-label={copy === 0 ? `Our partners, row ${rowIndex + 1}` : undefined}
                        aria-hidden={copy === 1}
                        className={
                          isStatic
                            ? "flex flex-wrap justify-center gap-4"
                            : "flex shrink-0 gap-4 pr-4"
                        }
                      >
                        {partners.map(({ name, detail }) => (
                          <li
                            key={name}
                            data-partner-card
                            className="flex h-[104px] w-[min(72vw,280px)] shrink-0 items-center justify-center rounded-2xl border border-foreground/[0.06] bg-surface-subtle px-5 text-center shadow-[0_8px_24px_-20px_color-mix(in_oklab,var(--ink)_32%,transparent)] sm:w-[280px]"
                          >
                            <span className="text-foreground/55">
                              <span className="block text-lg font-bold leading-tight tracking-tight sm:text-xl">
                                {name}
                              </span>
                              {detail && (
                                <span className="mt-1 block text-xs font-medium leading-tight sm:text-sm">
                                  {detail}
                                </span>
                              )}
                            </span>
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
