import type { StaticImageData } from "next/image";

import businessEmail from "@/public/images/blog/business-email.jpg";
import cyberSecurity from "@/public/images/blog/cyber-security.jpg";
import digitalTransformation from "@/public/images/blog/digital-transformation.jpg";
import erpSystems from "@/public/images/blog/erp-systems.jpg";
import webHosting from "@/public/images/blog/web-hosting.jpg";

/**
 * Blog posts. The /blog listing and every /blog/[slug] article read from here.
 *
 * SAMPLE CONTENT: these posts are placeholders written to show the design.
 * Replace them with ITQAAN's real articles (and real author names) before
 * launch. Cover photos are from Unsplash (free to use, no credit required).
 */

export type Category = "Insight" | "Software" | "Cloud" | "Security" | "Business";

/** Pill colours per category, all from the ITQAAN palette. */
export const CATEGORY_STYLES: Record<Category, string> = {
  Insight: "bg-secondary text-secondary-foreground",
  Software: "bg-primary text-white",
  Cloud: "bg-[#0171e3] text-white",
  Security: "bg-accent text-white",
  Business: "bg-[color-mix(in_oklab,var(--color-secondary),var(--ink)_35%)] text-white",
};

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  category: Category;
  /** ISO date, e.g. "2026-11-24". */
  date: string;
  author: { name: string; role: string };
  cover: StaticImageData;
  coverAlt: string;
  featured?: boolean;
  body: Block[];
};

const TEAM = { name: "ITQAAN Team", role: "Technology Solutions" };

export const POSTS: Post[] = [
  {
    slug: "digital-transformation-guide",
    title: "A practical guide to digital transformation for growing organizations",
    excerpt:
      "Moving from paper and spreadsheets to digital tools doesn't have to be overwhelming. Here's a step-by-step way to start.",
    category: "Insight",
    date: "2026-11-24",
    author: TEAM,
    cover: digitalTransformation,
    coverAlt: "Two colleagues discussing a project at a laptop",
    featured: true,
    body: [
      {
        type: "p",
        text: "Many organizations still run important work on paper forms, spreadsheets and long chains of messages. It works, until it doesn't: information gets lost, the same data is typed twice, and nobody has a clear picture of what's happening.",
      },
      {
        type: "p",
        text: "Digital transformation simply means changing how you work so that technology removes those problems. It isn't about buying the most software; it's about choosing the right changes in the right order.",
      },
      { type: "h2", text: "Start with your processes, not with software" },
      {
        type: "p",
        text: "Before looking at any tool, write down how work actually flows today. Who requests what? Where is information stored? Where do delays and mistakes happen most often? The answers show you where technology will make the biggest difference.",
      },
      { type: "h2", text: "Five steps to get started" },
      {
        type: "ol",
        items: [
          "Map your key processes and pick the one causing the most pain.",
          "Define what success looks like, such as faster approvals or fewer errors.",
          "Choose a tool or build a solution that fits that process.",
          "Move your existing data across carefully and train the people who will use it.",
          "Review the results after a few weeks, then move on to the next process.",
        ],
      },
      {
        type: "quote",
        text: "The best transformations start small, show results quickly, and build confidence for the next step.",
      },
      { type: "h2", text: "Bring your team along" },
      {
        type: "p",
        text: "New systems only succeed when people use them. Involve staff early, explain why the change helps them, and offer practical training. Small wins, like a report that now takes minutes instead of days, are the best way to build support.",
      },
      {
        type: "p",
        text: "If you're not sure where to begin, a short review of your current processes is the best first step. It gives you a clear, prioritized plan instead of a long list of tools.",
      },
    ],
  },
  {
    slug: "choosing-web-hosting",
    title: "How to choose the right hosting for your business website",
    excerpt:
      "Speed, security and support matter more than the lowest price. What to look for before you sign up.",
    category: "Cloud",
    date: "2026-11-17",
    author: TEAM,
    cover: webHosting,
    coverAlt: "Rows of servers with network cables in a data centre",
    body: [
      {
        type: "p",
        text: "Your hosting decides how fast your website loads, how often it's available and how safe your data is. Choosing on price alone often costs more later in lost visitors and emergency fixes.",
      },
      { type: "h2", text: "What to look for" },
      {
        type: "ul",
        items: [
          "Free SSL certificates, so every page loads over a secure connection.",
          "Automatic, regular backups you can restore from quickly.",
          "Enough storage and bandwidth for your traffic, with room to grow.",
          "Email accounts on your own domain.",
          "Responsive support from a team that understands your business.",
        ],
      },
      { type: "h2", text: "Shared, VPS or cloud?" },
      {
        type: "p",
        text: "Shared hosting suits most small business websites. As traffic or application needs grow, a virtual private server or cloud setup gives you dedicated resources and more control. A good provider will help you move up when you need to.",
      },
      {
        type: "p",
        text: "Already have a website? Moving it to better hosting is usually straightforward, and a careful migration keeps downtime to a minimum.",
      },
    ],
  },
  {
    slug: "protect-business-cyber-threats",
    title: "Simple steps to protect your business from cyber threats",
    excerpt:
      "Most attacks exploit basic gaps. These practical habits close the most common ones.",
    category: "Security",
    date: "2026-11-10",
    author: TEAM,
    cover: cyberSecurity,
    coverAlt: "Illuminated circuit board in the dark",
    body: [
      {
        type: "p",
        text: "Cyber attacks aren't only a problem for large companies. Smaller organizations are often targeted precisely because their defences are weaker. The good news is that a few basic habits block most common attacks.",
      },
      { type: "h2", text: "The essentials" },
      {
        type: "ol",
        items: [
          "Use strong, unique passwords and turn on two-step verification.",
          "Keep computers, phones and software up to date.",
          "Back up important data regularly and test that you can restore it.",
          "Give staff access only to what they need for their work.",
          "Teach your team to recognize suspicious emails and links.",
        ],
      },
      {
        type: "quote",
        text: "Many incidents begin with a single click on a convincing email, so awareness is one of your strongest defences.",
      },
      { type: "h2", text: "Know where you stand" },
      {
        type: "p",
        text: "A security assessment shows where your biggest risks are, so you can fix the most important things first instead of guessing.",
      },
    ],
  },
  {
    slug: "spreadsheets-vs-erp",
    title: "Spreadsheets or an ERP system: when is it time to switch?",
    excerpt:
      "Spreadsheets are a great start, but they have limits. Signs your organization has outgrown them.",
    category: "Software",
    date: "2026-11-03",
    author: TEAM,
    cover: erpSystems,
    coverAlt: "Laptop showing a business analytics dashboard",
    body: [
      {
        type: "p",
        text: "Spreadsheets are flexible and familiar, which is why almost every organization starts with them. As you grow, though, keeping finance, stock, sales and staff information in separate files becomes slow and error-prone.",
      },
      { type: "h2", text: "Signs you've outgrown spreadsheets" },
      {
        type: "ul",
        items: [
          "Several versions of the same file exist and nobody knows which is correct.",
          "The same information is typed into more than one place.",
          "Monthly reports take days to put together.",
          "Only one or two people understand how the files work.",
        ],
      },
      { type: "h2", text: "What an ERP system changes" },
      {
        type: "p",
        text: "An ERP brings your key information into one system, so every department works from the same up-to-date data. Reports are available when you need them, and routine tasks can be automated.",
      },
      {
        type: "p",
        text: "The switch works best with careful planning: clean your data first, move one area at a time, and train your team as you go.",
      },
    ],
  },
  {
    slug: "professional-business-email",
    title: "Why every business needs a professional email address",
    excerpt:
      "An address on your own domain builds trust with customers and keeps your communication under your control.",
    category: "Business",
    date: "2026-10-27",
    author: TEAM,
    cover: businessEmail,
    coverAlt: "Person using a laptop and smartphone at a desk",
    body: [
      {
        type: "p",
        text: "Customers notice whether an email comes from a free webmail address or from your own domain. A professional address shows you're an established organization and makes your messages easier to trust.",
      },
      { type: "h2", text: "More than appearances" },
      {
        type: "ul",
        items: [
          "Your organization, not an individual, owns every account.",
          "Accounts can be added or removed as staff join and leave.",
          "Better spam filtering and security for your whole team.",
          "Consistent branding across every message you send.",
        ],
      },
      {
        type: "p",
        text: "Setting it up is quick: register your domain, create accounts for your team and connect them to their phones and computers. Existing mailboxes can usually be moved across so nothing is lost.",
      },
    ],
  },
];

export function getPost(slug: string) {
  return POSTS.find((post) => post.slug === slug) ?? null;
}

/** Newest first. */
export function sortedPosts() {
  return [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Rough reading time at ~220 words per minute. */
export function readingTime(post: Post) {
  const words = post.body
    .map((b) => ("text" in b ? b.text : b.items.join(" ")))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}
