import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s · Itqaan Admin", default: "Itqaan Admin" },
  // The dashboard must never appear in search results.
  robots: { index: false, follow: false, nocache: true },
};

/** Admin area: no public header or footer (those live in app/(site)). */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
