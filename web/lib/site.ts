/**
 * The public address of the website, used for the sitemap, robots.txt and
 * absolute links in search-engine and social previews. Set SITE_URL in
 * production if the domain differs from itqanict.com.
 */
export function siteUrl(): string {
  const url = process.env.SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://itqanict.com" : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
