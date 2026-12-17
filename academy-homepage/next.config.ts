import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/base-path";

// No Cache Components here (unlike the other examples): every page uses the route segment config
// `export const revalidate = 60` (ISR), which Next.js 16 removes when cacheComponents is on.
// No `images` config: photos are plain <img> behind /photo/[id], which redirects to Onttle signed URLs that expire and must not be
// kept in an image optimizer cache.

// Public URL of this app (the gateway address, basePath included). Pages also answer on this app's own
// *.vercel.app address; the canonical Link header below points search engines at this URL instead.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? `https://example.onttle.com${BASE_PATH}`).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  basePath: BASE_PATH,
  async headers() {
    // rel="canonical" as an HTTP header: one rule covers every page (Next.js build files and API routes excluded)
    return [
      { source: "/", headers: [{ key: "Link", value: `<${SITE_URL}>; rel="canonical"` }] },
      {
        source: "/:path((?!_next/|api/).+)",
        headers: [{ key: "Link", value: `<${SITE_URL}/:path>; rel="canonical"` }],
      },
    ];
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
