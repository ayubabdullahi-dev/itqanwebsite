"use client";

import { MessagesSquare } from "lucide-react";

import { MegaMenu, MobileMegaMenu, type MegaMenuConfig } from "@/components/MegaMenu";
import { SERVICE_CATEGORIES } from "@/lib/services";

const SERVICE_COUNT = SERVICE_CATEGORIES.reduce((n, c) => n + c.services.length, 0);

/** Services menu content; the look comes from the shared MegaMenu. */
const SERVICES_MENU: MegaMenuConfig = {
  href: "/services",
  columns: SERVICE_CATEGORIES.map((category) => ({
    key: category.slug,
    title: category.title,
    href: `/services#${category.slug}`,
    items: category.services.map((service) => ({
      key: service.slug,
      href: `/services/${service.slug}`,
      title: service.title,
      text: service.tagline,
      icon: service.icon,
    })),
  })),
  footer: {
    label: "View all services",
    href: "/services",
    note: `${SERVICE_COUNT} services across ${SERVICE_CATEGORIES.length} areas`,
  },
  card: {
    icon: MessagesSquare,
    eyebrow: "Free consultation",
    title: "Not sure where to start?",
    text: "Tell us about your goals and we'll recommend the right solution for your organization.",
    cta: { label: "Book a consultation", href: "/contact" },
  },
};

export function ServicesMegaMenu(props: { linkClassName: string; label: React.ReactNode }) {
  return <MegaMenu config={SERVICES_MENU} {...props} />;
}

export function MobileServicesMenu(props: { linkClassName: string; onNavigate: () => void }) {
  return <MobileMegaMenu config={SERVICES_MENU} label="Services" {...props} />;
}
