"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Cloud,
  CodeXml,
  Headset,
  Layers,
  MessageCircleMore,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ---------- Edit hero content here ---------- */
const PRIMARY_CTA = { label: "Explore Our Services", href: "/services" };
// No company profile video exists yet. When one is available, change this to
// { label: "Watch Our Profile", href: "<video url>" } and swap the icon for Play.
const SECONDARY_CTA = { label: "Let's Talk", href: "/contact" };

type Service = {
  title: string;
  icon: LucideIcon;
  /** Position on the desktop stage (xl and up), in % of the stage. */
  position: string;
  /** Float loop offset so the cards drift out of sync. */
  delay: number;
};

const SERVICES: Service[] = [
  {
    title: "Software Development",
    icon: CodeXml,
    position: "xl:left-[6%] xl:top-[3%]",
    delay: 0,
  },
  {
    title: "ICT Solutions",
    icon: Layers,
    position: "xl:left-[58%] xl:top-[1%]",
    delay: 1.2,
  },
  {
    title: "Cloud & Infrastructure",
    icon: Cloud,
    position: "xl:left-[1.5%] xl:top-[40%]",
    delay: 0.6,
  },
  {
    title: "Consultancy & Support",
    icon: Headset,
    position: "xl:left-[57%] xl:top-[39%]",
    delay: 1.8,
  },
];
/* -------------------------------------------- */

const NAVY = "text-[#0e1b3d]";
/** Brand lime nudged toward navy so thin line icons stay legible on white. */
const LIME_INK = "text-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_12%)]";

/**
 * Entrance animation in CSS (tw-animate-css), so the hero is visible in the
 * server-rendered HTML and never waits on hydration. Disabled for users who
 * prefer reduced motion. Framer Motion only drives the ambient loops.
 */
const ENTER =
  "animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out fill-mode-both motion-reduce:animate-none";

export default function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden bg-white"
      >
        <HeroBackground />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:px-10 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] xl:gap-2 xl:pb-14 xl:pt-12">
          <HeroContent />
          <HeroVisual />
        </div>
      </section>
    </MotionConfig>
  );
}

/* ================= Left column ================= */

function HeroContent() {
  return (
    <div className="relative z-10 max-w-2xl">
      <p
        className={cn(
          "flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] sm:text-sm sm:tracking-[0.26em]",
          NAVY,
          ENTER
        )}
      >
        <span aria-hidden className="h-1 w-9 rounded-full bg-secondary" />
        Itqaan Technology Solutions
      </p>

      <h1
        id="hero-heading"
        className={cn(
          "mt-4 text-[2.4rem] font-bold leading-[1.06] tracking-tight sm:text-[3.2rem] xl:text-[2.85rem]",
          NAVY,
          ENTER,
          "delay-100"
        )}
      >
        <span className="block w-fit xl:whitespace-nowrap">Technology that moves</span>
        <span className="block bg-linear-to-r from-secondary to-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_16%)] bg-clip-text pb-1 text-transparent w-fit xl:whitespace-nowrap">
          your business forward.
        </span>
      </h1>

      <p
        className={cn(
          "mt-4 max-w-xl text-base leading-7 text-[#0e1b3d]/85 sm:text-[1.075rem]",
          ENTER,
          "delay-200"
        )}
      >
        We design, develop and deliver smart technology solutions that help
        businesses, institutions and organizations grow, operate efficiently,
        and thrive in the digital world.
      </p>

      <div
        className={cn(
          "mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4",
          ENTER,
          "delay-300"
        )}
      >
        <Button
          render={<Link href={PRIMARY_CTA.href} />}
          nativeButton={false}
          className={cn(
            "group h-12 gap-2.5 rounded-full bg-secondary px-7 text-base font-semibold shadow-lg shadow-secondary/30 hover:bg-[color-mix(in_oklab,var(--color-secondary),#0e1b3d_8%)] focus-visible:ring-secondary/50",
            NAVY
          )}
        >
          {PRIMARY_CTA.label}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </Button>

        <Button
          render={<Link href={SECONDARY_CTA.href} />}
          nativeButton={false}
          variant="outline"
          className={cn(
            "h-12 gap-2.5 rounded-full border-2 border-[#0e1b3d] bg-white px-7 text-base font-semibold hover:border-primary hover:bg-white hover:text-primary",
            NAVY
          )}
        >
          <MessageCircleMore aria-hidden className="size-4" />
          {SECONDARY_CTA.label}
        </Button>
      </div>
    </div>
  );
}

/* ================= Right column ================= */

/**
 * Below xl: laptop with the map behind it, then a grid of service cards.
 * xl and up: a wide stage that runs to the page edge, with every element
 * absolutely placed in % so the composition scales as one piece.
 */
function HeroVisual() {
  const reduce = useReducedMotion();

  return (
    <div className="relative xl:-mr-16 xl:aspect-[2.5/1] 2xl:-mr-32">
      {/* Stage: laptop, map and skyline */}
      <div className="relative mx-auto w-full max-w-lg pt-[6%] xl:absolute xl:inset-0 xl:max-w-none xl:pt-0">
        <div
          aria-hidden
          className="absolute inset-x-[5%] top-[10%] -z-10 h-[80%] rounded-full bg-[radial-gradient(closest-side,rgba(169,207,56,0.28),transparent)] blur-2xl xl:inset-x-auto xl:left-[10%] xl:w-[50%]"
        />

        <SomaliaMap
          className={cn(
            "absolute -right-[6%] top-0 h-[92%] xl:right-[6%] xl:top-[2%] xl:h-[80%]",
            ENTER,
            "delay-300 duration-1000"
          )}
        />
        <Skyline className="absolute bottom-[4%] right-0 hidden h-[40%] w-[44%] xl:block" />

        <div
          className={cn(
            "relative mb-[18%] ml-[14%] w-[80%] xl:absolute xl:left-[19%] xl:top-[9%] xl:mb-0 xl:ml-0 xl:w-[37%]",
            ENTER,
            "zoom-in-95 slide-in-from-bottom-8 duration-1000 delay-200"
          )}
        >
          <Laptop />
        </div>
      </div>

      <ul
        aria-label="Our core services"
        className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:mt-0 xl:block"
      >
        {SERVICES.map((service, i) => (
          <li
            key={service.title}
            style={{ animationDelay: `${500 + i * 100}ms` }}
            className={cn(
              "xl:absolute xl:z-10 xl:w-[7rem] 2xl:w-[7.6rem]",
              service.position,
              ENTER
            )}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -7, 0] }}
              transition={{
                duration: 6,
                delay: service.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-full"
            >
              <ServiceCard icon={service.icon} title={service.title} />
            </motion.div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ServiceCard({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl bg-white px-2.5 py-4 text-center shadow-[0_14px_34px_-14px_rgba(14,27,61,0.25)] ring-1 ring-[#0e1b3d]/5 xl:py-3.5">
      <Icon aria-hidden className={cn("size-7 xl:size-8", LIME_INK)} strokeWidth={1.8} />
      <span className={cn("text-[0.8rem] font-semibold leading-tight xl:text-[0.75rem]", NAVY)}>
        {title}
      </span>
    </div>
  );
}

/* ================= Laptop (CSS 3D) ================= */

/** Whole laptop turned to face front-left, seen slightly from above. */
const LAPTOP_TILT: CSSProperties = {
  transformStyle: "preserve-3d",
  transform: "rotateX(-12deg) rotateY(-24deg) rotateZ(-2deg)",
};
/** Lid leans back a little from the hinge. */
const LID_TILT: CSSProperties = {
  transformOrigin: "bottom",
  transform: "rotateX(8deg)",
};
/** Keyboard deck lies flat, hinged to the bottom of the lid. */
const DECK_FLAT: CSSProperties = {
  transformStyle: "preserve-3d",
  transformOrigin: "top",
  transform: "rotateX(90deg)",
};
/** Front edge of the deck, folded down to give the base thickness. */
const DECK_EDGE: CSSProperties = {
  transformOrigin: "top",
  transform: "rotateX(-90deg)",
};

function Laptop() {
  return (
    <div aria-hidden className="relative [perspective:1400px]">
      <div className="relative" style={LAPTOP_TILT}>
        {/* Lid */}
        <div
          className="relative rounded-[4%/6%] bg-linear-to-b from-[#2a3040] to-[#0b0f1a] p-[2.4%] shadow-[0_30px_60px_-24px_rgba(14,27,61,0.55)]"
          style={LID_TILT}
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-[2%/3%] [container-type:inline-size]">
            <Screen />
          </div>
        </div>

        {/* Keyboard deck */}
        <div
          className="absolute left-[-3%] right-[-3%] top-full h-[68%] rounded-b-[6%] rounded-t-sm bg-linear-to-b from-[#eef0f4] via-[#dfe3ea] to-[#c4cad4]"
          style={DECK_FLAT}
        >
          <div className="absolute inset-x-[7%] top-[8%] grid h-[52%] grid-cols-14 gap-[1.2%]">
            {Array.from({ length: 70 }, (_, i) => (
              <span key={i} className="rounded-[2px] bg-[#2b303b]/85" />
            ))}
          </div>
          <div className="absolute left-1/2 top-[66%] h-[28%] w-[30%] -translate-x-1/2 rounded-md bg-[#cfd4dc] ring-1 ring-black/5" />
          <div
            className="absolute inset-x-0 top-full h-[5%] min-h-1.5 rounded-b-md bg-linear-to-b from-[#b9bfca] to-[#8e95a2]"
            style={DECK_EDGE}
          />
        </div>
      </div>

      {/* Ground shadow */}
      <div className="absolute -bottom-[34%] left-[-14%] -z-10 h-[16%] w-[110%] rounded-[50%] bg-[#0e1b3d]/25 blur-xl" />
    </div>
  );
}

function Screen() {
  return (
    <div className="absolute inset-0 bg-linear-to-br from-white via-[#f1f8e1] to-[#cfe58a]">
      {/* Wallpaper waves */}
      <svg
        viewBox="0 0 160 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id="hero-screen-wave" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#a9cf38" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#6f9a1d" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M0 62 C 40 48 70 86 110 70 S 150 44 160 40 V100 H0 Z"
          fill="url(#hero-screen-wave)"
          opacity="0.55"
        />
        <path
          d="M0 80 C 36 64 78 98 118 82 S 152 62 160 60 V100 H0 Z"
          fill="url(#hero-screen-wave)"
        />
        <path
          d="M0 70 C 44 56 74 92 114 76 S 150 52 160 48"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.7"
          strokeWidth="0.8"
        />
        <path
          d="M40 0 C 70 22 96 10 160 30 V0 Z"
          fill="#a9cf38"
          opacity="0.12"
        />
      </svg>

      {/* Brand mark */}
      <div className="absolute inset-0 flex items-center justify-center gap-[3cqw] pb-[6cqw]">
        <span className="flex size-[13cqw] items-center justify-center rounded-[3cqw] bg-primary font-display text-[7.5cqw] font-bold text-white shadow-[0_2cqw_4cqw_-1cqw_rgba(66,90,168,0.55)]">
          I
        </span>
        <span className="font-display text-[11cqw] font-bold tracking-tight text-primary">
          Itqaan
        </span>
      </div>

      {/* Glass reflection */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/35 via-transparent to-transparent" />
    </div>
  );
}

/* ================= Somalia map ================= */

/** Outline projected from real border coordinates (lon/lat × 20). */
const SOMALIA_PATH =
  "M45.0 14.8 L51.4 18.4 L55.4 26.8 L64.4 35.0 L74.2 35.2 L93.2 30.0 L115.0 27.6 L132.6 21.4 L142.4 20.2 L149.6 16.4 L161.0 15.8 L167.4 15.4 L176.6 12.4 L187.2 10.4 L196.6 3.6 L204.2 3.6 L204.6 9.0 L202.8 20.6 L203.0 31.2 L198.6 38.4 L193.0 60.0 L183.4 82.4 L171.0 108.0 L153.8 137.2 L136.8 159.6 L113.2 186.8 L93.2 203.0 L63.4 223.0 L44.8 238.2 L22.8 262.4 L18.2 273.0 L13.6 277.6 L1.8 261.2 L1.8 188.4 L19.2 165.6 L24.6 159.4 L37.4 159.0 L55.2 144.8 L81.2 144.0 L137.8 84.0 L121.0 84.2 L55.6 60.4 L48.0 53.2 L40.6 43.6 L33.2 32.6 L37.6 25.4 Z";

/** Mogadishu, projected with the same formula. */
const MOGADISHU = { x: 88.8, y: 203.2 };

/** Soft light flares scattered over the map. */
const SPARKLES = [
  { x: 150, y: 40, r: 9 },
  { x: 120, y: 120, r: 7 },
  { x: 70, y: 196, r: 6 },
];

function SomaliaMap({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 208 282"
      className={cn("pointer-events-none aspect-[208/282] overflow-visible", className)}
    >
      <defs>
        <pattern
          id="hero-map-dots"
          width="4.2"
          height="4.2"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2.1" cy="2.1" r="1.45" fill="#8fbf2a" />
        </pattern>
        <linearGradient id="hero-map-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="78%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.25" />
        </linearGradient>
        <mask id="hero-map-mask">
          <rect width="208" height="282" fill="url(#hero-map-fade)" />
        </mask>
        <radialGradient id="hero-map-flare">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="35%" stopColor="#e9f6c4" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#a9cf38" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g mask="url(#hero-map-mask)">
        <path d={SOMALIA_PATH} fill="#a9cf38" fillOpacity="0.18" />
        <path d={SOMALIA_PATH} fill="url(#hero-map-dots)" />
        <path
          d={SOMALIA_PATH}
          fill="none"
          stroke="#8fbf2a"
          strokeOpacity="0.8"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </g>

      {SPARKLES.map((s) => (
        <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} fill="url(#hero-map-flare)" />
      ))}

      {/* Mogadishu HQ marker */}
      <circle
        cx={MOGADISHU.x}
        cy={MOGADISHU.y}
        r="6"
        fill="#425aa8"
        fillOpacity="0.35"
        className="origin-center animate-ping [transform-box:fill-box] motion-reduce:animate-none"
      />
      <circle
        cx={MOGADISHU.x}
        cy={MOGADISHU.y}
        r="3.5"
        fill="#425aa8"
        stroke="#fff"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/* ================= Skyline ================= */

function Skyline({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 420 140"
      preserveAspectRatio="xMidYMax meet"
      className={className}
    >
      <defs>
        <linearGradient id="hero-skyline" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#a9cf38" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#a9cf38" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="hero-skyline-far" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#425aa8" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#425aa8" stopOpacity="0.04" />
        </linearGradient>
      </defs>

      {/* Far layer */}
      <g fill="url(#hero-skyline-far)">
        <rect x="20" y="70" width="18" height="70" rx="2" />
        <rect x="60" y="52" width="16" height="88" rx="2" />
        <rect x="150" y="60" width="20" height="80" rx="2" />
        <rect x="300" y="56" width="18" height="84" rx="2" />
        <rect x="372" y="66" width="20" height="74" rx="2" />
      </g>

      {/* Near layer */}
      <g fill="url(#hero-skyline)">
        <rect x="0" y="92" width="26" height="48" rx="2" />
        <rect x="32" y="76" width="22" height="64" rx="2" />
        <rect x="82" y="84" width="30" height="56" rx="2" />
        <rect x="118" y="62" width="20" height="78" rx="2" />
        <rect x="176" y="82" width="30" height="58" rx="2" />
        {/* Mosque: dome and minaret */}
        <path d="M222 140 V108 a30 30 0 0 1 60 0 V140 Z" />
        <rect x="248" y="68" width="8" height="24" rx="1" />
        <rect x="292" y="22" width="10" height="118" rx="2" />
        <path d="M292 22 L297 10 L302 22 Z" />
        <rect x="322" y="80" width="26" height="60" rx="2" />
        <rect x="354" y="70" width="22" height="70" rx="2" />
        <rect x="384" y="96" width="36" height="44" rx="2" />
      </g>

      {/* Tree line */}
      <path
        d="M0 140 C 10 124 22 132 30 126 S 50 120 60 128 S 84 118 96 128 S 124 120 136 128 S 166 118 180 128 S 210 120 224 130 S 262 120 280 130 S 316 118 330 128 S 366 120 380 128 S 408 120 420 126 V140 Z"
        fill="#a9cf38"
        fillOpacity="0.45"
      />
    </svg>
  );
}

/* ================= Background ================= */

type Blob = {
  /** Placement, size, colour and blur. */
  className: string;
  /** Keyframes, as % of the blob's own size so movement scales with it. */
  x: string[];
  y: string[];
  scale: number[];
  /** Loop length in seconds (kept between 12 and 20). */
  duration: number;
};

/**
 * Large blurred brand-colour blobs that drift slowly, so lime and blue
 * blend into each other. Only `transform` is animated, which the GPU
 * composites cheaply; the blur itself is static.
 */
const BLOBS: Blob[] = [
  {
    className:
      "-left-[12rem] -top-[10rem] size-[34rem] bg-[radial-gradient(closest-side,rgba(169,207,56,0.42),rgba(169,207,56,0.12)_60%,transparent)] sm:size-[42rem]",
    x: ["0%", "22%", "8%", "0%"],
    y: ["0%", "14%", "26%", "0%"],
    scale: [1, 1.12, 0.94, 1],
    duration: 18,
  },
  {
    className:
      "-right-[10rem] -top-[12rem] size-[32rem] bg-[radial-gradient(closest-side,rgba(66,90,168,0.26),rgba(66,90,168,0.08)_60%,transparent)] sm:size-[40rem]",
    x: ["0%", "-18%", "-6%", "0%"],
    y: ["0%", "20%", "6%", "0%"],
    scale: [1, 0.92, 1.1, 1],
    duration: 20,
  },
  {
    className:
      "left-[30%] top-[20%] size-[28rem] bg-[radial-gradient(closest-side,rgba(206,220,255,0.7),rgba(206,220,255,0.2)_60%,transparent)] sm:size-[36rem]",
    x: ["0%", "-24%", "16%", "0%"],
    y: ["0%", "-12%", "10%", "0%"],
    scale: [1, 1.15, 0.9, 1],
    duration: 16,
  },
  {
    className:
      "-bottom-[14rem] right-[8%] size-[32rem] bg-[radial-gradient(closest-side,rgba(169,207,56,0.36),rgba(169,207,56,0.1)_60%,transparent)] sm:size-[40rem]",
    x: ["0%", "-20%", "10%", "0%"],
    y: ["0%", "-16%", "-4%", "0%"],
    scale: [1, 1.08, 0.95, 1],
    duration: 14,
  },
  {
    className:
      "-bottom-[12rem] -left-[6rem] size-[26rem] bg-[radial-gradient(closest-side,rgba(225,242,190,0.8),rgba(225,242,190,0.2)_60%,transparent)] sm:size-[32rem]",
    x: ["0%", "26%", "12%", "0%"],
    y: ["0%", "-10%", "-22%", "0%"],
    scale: [1, 0.94, 1.12, 1],
    duration: 19,
  },
];

function HeroBackground() {
  const reduce = useReducedMotion();

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Base wash: white with very light blue and green tones */}
      <div className="absolute inset-0 bg-linear-to-br from-[#f4f7ff] via-white to-[#f3f9e6]" />

      {/* Animated gradient blobs */}
      {BLOBS.map((blob, i) => (
        <motion.div
          key={i}
          initial={false}
          animate={
            reduce ? undefined : { x: blob.x, y: blob.y, scale: blob.scale }
          }
          transition={{
            duration: blob.duration,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.35, 0.7, 1],
          }}
          className={cn(
            "absolute rounded-full blur-2xl will-change-transform",
            blob.className
          )}
        />
      ))}

      {/* Slow rotating sheen that blends the two brand colours */}
      <motion.div
        initial={false}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute left-1/2 top-1/2 size-[110vmax] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,rgba(169,207,56,0.10),rgba(66,90,168,0.07),rgba(255,255,255,0)_45%,rgba(169,207,56,0.08)_70%,rgba(66,90,168,0.06),rgba(169,207,56,0.10))] opacity-80 will-change-transform"
      />

      {/* Flowing lime swooshes */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-44 w-full sm:h-56"
      >
        <defs>
          <linearGradient id="hero-wave-a" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#a9cf38" stopOpacity="0.35" />
            <stop offset="40%" stopColor="#a9cf38" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#a9cf38" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="hero-wave-b" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#a9cf38" stopOpacity="0.5" />
            <stop offset="55%" stopColor="#a9cf38" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#a9cf38" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M0 120 C 240 150 420 250 760 210 S 1220 90 1440 60 V260 H0 Z"
          fill="url(#hero-wave-b)"
        />
        <path
          d="M0 200 C 300 190 520 260 860 236 S 1280 150 1440 140 V260 H0 Z"
          fill="url(#hero-wave-a)"
        />
        <path
          d="M0 96 C 260 130 460 236 780 196 S 1230 70 1440 40"
          fill="none"
          stroke="#a9cf38"
          strokeOpacity="0.6"
          strokeWidth="2"
        />
        <path
          d="M0 140 C 280 170 480 250 800 222 S 1250 110 1440 90"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.9"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}
