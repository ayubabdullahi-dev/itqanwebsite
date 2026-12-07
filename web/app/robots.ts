import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

/** /robots.txt: the public site is open to search engines; the dashboard and API are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
