import {
  Gem,
  Handshake,
  Lightbulb,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

/**
 * About page content.
 *
 * Only facts already on the website are stated (HQ address, services).
 * The three lists at the bottom are EMPTY on purpose: fill them with ITQAAN's
 * real history, figures and team, and their sections appear automatically.
 * Nothing is shown until real data is added, so nothing is invented.
 */

export const VALUES: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: "Itqaan: excellence",
    text: "Our name means doing work with mastery and care. We hold every project, big or small, to that standard.",
    icon: Gem,
  },
  {
    title: "Integrity",
    text: "Honest advice, clear proposals and no hidden costs. We recommend what's right for you, not what's easiest to sell.",
    icon: ShieldCheck,
  },
  {
    title: "Partnership",
    text: "We work alongside your team, explain things in plain language and stay with you long after launch.",
    icon: Handshake,
  },
  {
    title: "Innovation",
    text: "We keep learning and bring practical, modern solutions that fit the realities of your organization.",
    icon: Lightbulb,
  },
];

/** Story timeline, e.g. { year: "2020", title: "Founded", text: "…" }. */
export const MILESTONES: { year: string; title: string; text: string }[] = [];

/** Key numbers, e.g. { value: "120+", label: "Projects delivered" }. Real figures only. */
export const STATS: { value: string; label: string }[] = [];

/** Leadership / team, e.g. { name: "…", role: "…" }. Add photos later if wanted. */
export const TEAM: { name: string; role: string }[] = [];
