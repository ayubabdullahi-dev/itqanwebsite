import { ExternalLink, MapPin } from "lucide-react";

const mapSearch = "Reef Tower, Shangaani, Mogadishu, Somalia";
const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapSearch)}&output=embed`;
const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearch)}`;

export default function ContactMap() {
  return (
    <section aria-labelledby="office-map-title" className="mx-auto mt-16 max-w-5xl sm:mt-20">
      <div className="mb-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Visit us
        </p>
        <h2
          id="office-map-title"
          className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
        >
          Find our office
        </h2>
        <p className="mt-2 inline-flex items-center gap-2 text-sm text-foreground/70">
          <MapPin aria-hidden="true" className="size-4 text-primary" />
          HQ, Reef Tower, Shangaani, Mogadishu, Somalia
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-foreground/6 bg-card p-2 shadow-[0_18px_60px_color-mix(in_oklab,var(--ink)_9%,transparent)]">
        <iframe
          title="Google Map showing Reef Tower, Shangaani, Mogadishu"
          src={mapEmbedUrl}
          className="h-[320px] w-full rounded-2xl sm:h-[400px]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      <a
        href={mapLink}
        target="_blank"
        rel="noreferrer"
        className="mx-auto mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:text-primary/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        Open in Google Maps
        <ExternalLink aria-hidden="true" className="size-4" />
      </a>
    </section>
  );
}
