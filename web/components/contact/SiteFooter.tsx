import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

const productLinks = [
  { label: "Maareeye ERP", href: "/products" },
  { label: "Medicore", href: "/products" },
  { label: "LearnHub", href: "/products" },
  { label: "UniWare", href: "/products" },
  { label: "Hoy Property", href: "/products" },
];

const resourceLinks = [
  { label: "About", href: "/about" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "FAQs", href: "/faqs" },
  { label: "Blog", href: "/blog" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.7fr_0.8fr_0.8fr_1fr] lg:gap-12 lg:px-10 lg:py-16">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary font-display text-lg font-bold text-white">
              I
            </span>
            <span className="font-display text-2xl font-bold tracking-tight text-primary">
              Itqaan
            </span>
          </Link>
          <p className="mt-5 text-sm leading-7 text-slate-600">
            We believe that the prospect presented by technology has never been
            more auspicious. We help businesses grow through practical digital
            solutions.
          </p>
        </div>

        <FooterLinkGroup title="Products" links={productLinks} />
        <FooterLinkGroup title="Resources" links={resourceLinks} />

        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Get in touch
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>
              <a
                className="inline-flex items-center gap-2 transition hover:text-primary"
                href="mailto:info@itqaanict.com"
              >
                <Mail aria-hidden="true" className="size-4 text-primary" />
                info@itqaanict.com
              </a>
            </li>
            <li className="inline-flex items-start gap-2">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              HQ Shangaani, Mogadishu, Somalia
            </li>
            <li>
              <Link
                className="font-medium text-primary transition hover:text-primary/75"
                href="/contact"
              >
                Need support? Contact us
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-slate-500 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <p>© {new Date().getFullYear()} Itqaan. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <Link className="transition hover:text-primary" href="/privacy">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-primary" href="/terms">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h2 className="font-display text-sm font-semibold text-slate-900">
        {title}
      </h2>
      <ul className="mt-4 space-y-3 text-sm text-slate-600">
        {links.map(({ label, href }) => (
          <li key={label}>
            <Link
              className="transition hover:text-primary"
              href={href}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
