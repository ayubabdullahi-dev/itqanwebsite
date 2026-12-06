import {
  FolderTree,
  Images,
  Layers,
  LayoutDashboard,
  Newspaper,
  Package,
  Palette,
  Tags,
  type LucideIcon,
} from "lucide-react";

import type { Role } from "@itqaan/shared";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Roles that can see the item (default: everyone signed in). */
  roles?: Role[];
  /** Planned items show as "Soon" until their phase is built. */
  phase?: number;
  description: string;
};

export type AdminNavGroup = { label: string; items: AdminNavItem[] };

/** Dashboard navigation. Items get real links as their phase is delivered. */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "General",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard, description: "Your dashboard home" },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Products", href: "/admin/products", icon: Package, phase: 6, description: "Product pages, features and screenshots" },
      { label: "Product categories", href: "/admin/product-categories", icon: FolderTree, phase: 6, description: "Group products by sector" },
      { label: "Sub-products", href: "/admin/sub-products", icon: Layers, phase: 7, description: "Modules within a product" },
      { label: "Blog posts", href: "/admin/blog", icon: Newspaper, phase: 8, description: "Write, schedule and publish articles" },
      { label: "Blog categories", href: "/admin/blog-categories", icon: Tags, phase: 8, description: "Organise articles by topic" },
      { label: "Media library", href: "/admin/media", icon: Images, phase: 4, description: "Images for products, posts and the logo" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Brand identity", href: "/admin/brand", icon: Palette, roles: ["ADMIN"], phase: 5, description: "Logo and the three brand colours" },
    ],
  },
];

export function navForRole(role: Role): AdminNavGroup[] {
  return ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}
