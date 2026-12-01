"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Wrap page content in this and mark elements with `data-reveal`: each one
 * fades up as it scrolls into view (GSAP ScrollTrigger.batch, so items that
 * enter together stagger nicely). Elements already on screen at load just
 * appear. Skipped for users who prefer reduced motion.
 */
export default function RevealOnScroll({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = gsap.utils
        .toArray<HTMLElement>("[data-reveal]", root)
        // Leave anything already visible alone, so there's no flash at load.
        .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);

      gsap.set(items, { opacity: 0, y: 36 });
      ScrollTrigger.batch(items, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.09,
            clearProps: "transform,opacity",
          }),
      });
    });

    return () => mm.revert();
  }, []);

  return <div ref={ref}>{children}</div>;
}
