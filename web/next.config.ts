import type { NextConfig } from "next";

/**
 * Uploaded images are served from Supabase Storage in production. When
 * MEDIA_PUBLIC_BASE_URL is set, Next.js may optimise images from that host's
 * /media/ folder only. (In local development the dashboard shows media
 * unoptimised, so no private-network access is ever enabled.)
 */
type RemotePattern = Exclude<NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]>[number], URL>;
const mediaPatterns: RemotePattern[] = [];
if (process.env.MEDIA_PUBLIC_BASE_URL) {
  const url = new URL(process.env.MEDIA_PUBLIC_BASE_URL);
  mediaPatterns.push({
    protocol: url.protocol.replace(":", "") as "http" | "https",
    hostname: url.hostname,
    port: url.port,
    pathname: `${url.pathname.replace(/\/+$/, "")}/media/**`,
  });
}

/**
 * Security headers for every response. (A Content-Security-Policy is not set
 * yet: it needs per-request nonces for Next.js's inline scripts, which would
 * make every page dynamic. See docs/DEPLOYMENT.md.)
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Location stays available to the site itself for "Use my weather" on the homepage.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The dashboard may never be shown inside another page (this overrides
      // X-Frame-Options in modern browsers).
      ...["/admin", "/admin/:path*"].map((source) => ({ source, headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }] })),
    ];
  },
  experimental: {
    agentFeedback: true,
    serverActions: {
      // Media uploads go through a Server Action: 10 MB images plus multipart overhead.
      bodySizeLimit: "11mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: mediaPatterns,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
