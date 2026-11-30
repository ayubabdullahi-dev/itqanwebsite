"use client";

import { useState } from "react";
import Link from "next/link";

const resourceLinks = [
  { label: "Blogs", href: "/blog" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "Help Center", href: "/help-center" },
  { label: "FAQs", href: "/faqs" },
  { label: "About", href: "/about" },
];

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
];

const linkStyle =
  "rounded-full px-4 py-2.5 font-sans text-sm font-medium text-[#18181B] transition hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function Header() {
  const [isResourcesOpen, setIsResourcesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  function closeMenus() {
    setIsResourcesOpen(false);
    setIsMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-primary/10 bg-white/95 shadow-sm backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="relative mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
      >
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-3 rounded-lg font-display focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-lg font-bold text-white shadow-sm">
            I
          </span>
          <span className="text-xl font-bold tracking-tight text-primary">
            Itqaan
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navigationLinks.map((link) => (
            <Link key={link.href} href={link.href} className={linkStyle}>
              {link.label}
            </Link>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setIsResourcesOpen(true)}
            onMouseLeave={() => setIsResourcesOpen(false)}
            onFocus={() => setIsResourcesOpen(true)}
            onBlur={(event) => {
              const nextTarget = event.relatedTarget;
              if (
                !(nextTarget instanceof Node) ||
                !event.currentTarget.contains(nextTarget)
              ) {
                setIsResourcesOpen(false);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsResourcesOpen(false);
            }}
          >
            <button
              type="button"
              aria-expanded={isResourcesOpen}
              aria-controls="desktop-resources-menu"
              onClick={() => setIsResourcesOpen(true)}
              className={`${linkStyle} flex items-center gap-2 ${
                isResourcesOpen ? "bg-primary/5" : ""
              }`}
            >
              Resources
              <svg
                aria-hidden="true"
                className={`h-4 w-4 transition-transform ${
                  isResourcesOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  d="m5 7.5 5 5 5-5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </button>
            <ul
              id="desktop-resources-menu"
              hidden={!isResourcesOpen}
              className="absolute left-0 top-full mt-3 w-60 rounded-2xl border border-stone-100 bg-white p-2 shadow-xl shadow-stone-900/10"
            >
              {resourceLinks.map((resource) => (
                <li key={resource.href}>
                  <Link
                    href={resource.href}
                    onClick={closeMenus}
                    className="block rounded-xl px-4 py-3 font-sans text-sm font-medium text-[#18181B] transition hover:bg-secondary/20 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {resource.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Link
          href="/contact"
          className="hidden rounded-full bg-secondary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:inline-flex"
        >
          Contact Us
        </Link>

        <button
          type="button"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => {
            setIsMobileMenuOpen((isOpen) => !isOpen);
            setIsResourcesOpen(false);
          }}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 text-primary transition hover:border-secondary hover:bg-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
        >
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            {isMobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 6l12 12M18 6 6 18"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 7h16M4 12h16M4 17h16"
              />
            )}
          </svg>
        </button>

        {isMobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full border-b border-stone-200 bg-white p-4 shadow-xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenus}
                  className={linkStyle}
                >
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                aria-expanded={isResourcesOpen}
                aria-controls="mobile-resources-menu"
                onClick={() => setIsResourcesOpen((isOpen) => !isOpen)}
                className={`${linkStyle} flex items-center justify-between text-left`}
              >
                Resources
                <svg
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform ${
                    isResourcesOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <path
                    d="m5 7.5 5 5 5-5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
              <ul
                id="mobile-resources-menu"
                hidden={!isResourcesOpen}
                className="ml-3 border-l-2 border-secondary pl-3"
              >
                {resourceLinks.map((resource) => (
                  <li key={resource.href}>
                    <Link
                      href={resource.href}
                      onClick={closeMenus}
                      className="block rounded-lg px-4 py-2.5 font-sans text-sm font-medium text-[#18181B] transition hover:bg-secondary/20 hover:text-primary"
                    >
                      {resource.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/contact"
                onClick={closeMenus}
                className="mt-2 inline-flex justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                Contact Us
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
