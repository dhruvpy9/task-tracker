import type { NextConfig } from "next";

/**
 * cacheComponents / partialPrefetching are intentionally OFF.
 * This app renders entirely on the client (Supabase data + realtime), so it
 * gains nothing from them — and with them on, Vercel's route table has no
 * fallback from a per-segment prefetch (`/x.segments/…segment.rsc`) to the
 * route's `.rsc`, so client-side navigations could hit Vercel's NOT_FOUND.
 */
const nextConfig: NextConfig = {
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
