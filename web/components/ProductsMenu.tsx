"use client";

import { Wrench } from "lucide-react";

import { MegaMenu, MobileMegaMenu, type MegaMenuConfig } from "@/components/MegaMenu";
import { PRODUCTS } from "@/lib/products";

/**
 * Products menu content, rendered by the same MegaMenu as Services: a
 * narrower panel (same spot under the navbar) listing just the products.
 */
const PRODUCTS_MENU: MegaMenuConfig = {
  href: "/products",
  widthClass: "w-[min(46rem,calc(100vw-2rem))]",
  columns: [
    {
      key: "products",
      title: "Our products",
      href: "/products",
      items: PRODUCTS.map((product) => ({
        key: product.slug,
        href: `/products/${product.slug}`,
        title: product.name,
        text: product.tagline[0],
        icon: product.icon,
      })),
    },
  ],
  footer: {
    label: "View all products",
    href: "/products",
    note: `${PRODUCTS.length} ready-made systems`,
  },
  card: {
    icon: Wrench,
    eyebrow: "Custom build",
    title: "Need something tailored?",
    text: "We can adapt one of our products or build a system around how your organization works.",
    cta: { label: "Request a demo", href: "/contact" },
  },
};

export function ProductsMenu(props: { linkClassName: string; label: React.ReactNode }) {
  return <MegaMenu config={PRODUCTS_MENU} {...props} />;
}

export function MobileProductsMenu(props: { linkClassName: string; onNavigate: () => void }) {
  return <MobileMegaMenu config={PRODUCTS_MENU} label="Products" {...props} />;
}
