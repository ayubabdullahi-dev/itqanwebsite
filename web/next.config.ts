import type { NextConfig } from "next";

/**
 * Uploaded images are served from AWS S3 (or CloudFront) in production. When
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

const nextConfig: NextConfig = {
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
