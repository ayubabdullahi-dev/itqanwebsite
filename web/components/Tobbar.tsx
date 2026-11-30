"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ---------- Edit your details here ---------- */
const CONTACT = {
  phone: { label: "+252 61 xxxxx", href: "tel:+25261xxxxx" },
  email: { label: "info@itqaanict.com", href: "mailto:info@itqaanict.com" },
  address: { label: "HQ, Reef Tower, Shangaani, Mogadishu - Somalia", href: "#" },
};

const LINKS: { label: string; href: string }[] = [
  // { label: "News", href: "/news" },
  // { label: "Career", href: "/career" },
];
const CTA = { label: "Free Booking", href: "/contact" };
/* -------------------------------------------- */

function Separator() {
  return (
    <span
      data-item
      aria-hidden
      className="hidden h-4 w-px bg-white/30 lg:block"
    />
  );
}

/** Link with a Framer Motion underline that draws in on hover/focus. */
function BarLink({
  href,
  children,
  className,
  icon: Icon,
  external,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ComponentType<{ className?: string }>;
  external?: boolean;
}) {
  const content = (
    <motion.span
      initial="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap={{ scale: 0.97 }}
      className="relative inline-flex items-center gap-2"
    >
      {Icon && <Icon className="size-4 shrink-0 opacity-80" />}
      <span>{children}</span>
      <motion.span
        aria-hidden
        variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        style={{ originX: 0 }}
        className="absolute -bottom-1 left-0 h-px w-full bg-white"
      />
    </motion.span>
  );

  const shared = cn(
    "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#651416]",
    className
  );

  return external ? (
    <a data-item href={href} className={shared}>
      {content}
    </a>
  ) : (
    <Link data-item href={href} className={shared}>
      {content}
    </Link>
  );
}

export function ContactBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // GSAP: one orchestrated entrance. The bar drops in, then items stagger.
  useEffect(() => {
    if (reduce || !barRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(barRef.current, { yPercent: -100, duration: 0.6 }).from(
        "[data-item]",
        { y: -8, opacity: 0, duration: 0.45, stagger: 0.06 },
        "-=0.2"
      );
    }, barRef);

    return () => ctx.revert();
  }, [reduce]);

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Contact information"
      className="w-full bg-secondary text-sm "
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-x-6 gap-y-2 px-4 py-3 lg:flex-row">
        <BarLink href={CONTACT.phone.href} icon={Phone} external>
          {CONTACT.phone.label}
        </BarLink>
        <Separator />

        <BarLink href={CONTACT.email.href} icon={Mail} external>
          {CONTACT.email.label}
        </BarLink>
        <Separator />

        <span data-item className="inline-flex items-center gap-2">
          <MapPin className="size-4 shrink-0 opacity-80" />
          {CONTACT.address.label}
        </span>
        <Separator />

        <nav
          aria-label="Quick links"
          className="flex items-center gap-4 font-semibold"
        >
          {LINKS.map((l) => (
            <BarLink key={l.href} href={l.href}>
              {l.label}
            </BarLink>
          ))}

          {/* Framer Motion hover/tap on the shadcn Button */}
          <motion.div
            data-item
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <Button
              render={<Link href={CTA.href} />}
              nativeButton={false}
              size="sm"
              variant="secondary"
              className="h-8 bg-white font-semibold text-[#651416] hover:bg-white/90"
            >
              {CTA.label}
            </Button>
          </motion.div>
        </nav>
      </div>
    </div>
  );
}

export default ContactBar;