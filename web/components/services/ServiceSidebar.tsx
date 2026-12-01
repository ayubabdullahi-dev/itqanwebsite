import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { SERVICE_CATEGORIES } from "@/lib/services";

/**
 * "Our Services" navigation for detail pages (inspired by J-Tech): every
 * category is a collapsible group, the current one opens automatically and
 * the current page is highlighted. Uses native <details>, so it works
 * without JavaScript and is keyboard accessible.
 */
export default function ServiceSidebar({ current }: { current: string }) {
  return (
    <nav aria-label="All services" className="rounded-[1.75rem] bg-[#f3f5f9] p-5 sm:p-6">
      <p className="px-2 text-lg font-semibold text-[#0e1b3d]">Our Services</p>
      <ul className="mt-3 space-y-1">
        {SERVICE_CATEGORIES.map((category) => {
          const open = category.services.some((s) => s.slug === current);
          return (
            <li key={category.slug}>
              <details open={open} className="group/cat">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-2 py-2.5 text-[0.95rem] font-semibold text-[#0e1b3d] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                  {category.title}
                  <ChevronDown
                    aria-hidden
                    className="size-4 text-[#0e1b3d]/50 transition-transform group-open/cat:rotate-180"
                  />
                </summary>
                <ul className="mb-2 ml-2 mt-1 space-y-0.5 border-l border-[#0e1b3d]/10 pl-3">
                  {category.services.map((service) => {
                    const active = service.slug === current;
                    return (
                      <li key={service.slug}>
                        <Link
                          href={`/services/${service.slug}`}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-primary",
                            active
                              ? "bg-[#0e1b3d] font-semibold text-white"
                              : "text-[#0e1b3d]/75 hover:bg-white hover:text-[#0e1b3d]"
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "size-1.5 shrink-0 rounded-full",
                              active ? "bg-secondary" : "bg-[#0e1b3d]/25"
                            )}
                          />
                          {service.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
