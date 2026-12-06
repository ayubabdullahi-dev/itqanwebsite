import { Mail, MapPin, Phone } from "lucide-react";

const contactMethods = [
  {
    title: "Our address",
    detail: "HQ, Reef Tower, Shangaani, Mogadishu, Somalia",
    href: null,
    Icon: MapPin,
  },
  {
    title: "Email us",
    detail: "info@itqaanict.com",
    href: "mailto:info@itqaanict.com",
    Icon: Mail,
  },
  {
    title: "Call us",
    detail: "Phone number available on request",
    href: "mailto:info@itqaanict.com?subject=Phone%20contact",
    Icon: Phone,
  },
];

export default function ContactMethods() {
  return (
    <section
      aria-label="Contact details"
      className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-3 sm:gap-5 lg:mt-12"
    >
      {contactMethods.map(({ title, detail, href, Icon }) => {
        const content = (
          <>
            <span className="mb-4 inline-flex size-11 items-center justify-center rounded-2xl bg-secondary/20 text-primary">
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.7} />
            </span>
            <span className="font-display text-base font-semibold text-foreground">
              {title}
            </span>
            <span className="mt-2 text-sm leading-6 text-foreground/70">
              {detail}
            </span>
          </>
        );

        return href ? (
          <a
            key={title}
            href={href}
            className="group flex min-h-44 flex-col items-center justify-center rounded-2xl border border-foreground/6 bg-card/90 p-6 text-center shadow-[0_12px_40px_color-mix(in_oklab,var(--ink)_7%,transparent)] transition hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_16px_44px_color-mix(in_oklab,var(--ink)_11%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {content}
          </a>
        ) : (
          <div
            key={title}
            className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-foreground/6 bg-card/90 p-6 text-center shadow-[0_12px_40px_color-mix(in_oklab,var(--ink)_7%,transparent)]"
          >
            {content}
          </div>
        );
      })}
    </section>
  );
}
