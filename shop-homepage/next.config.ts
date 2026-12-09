import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/base-path";

// No Cache Components here (unlike the other examples): every page uses the route segment config
// `export const revalidate = 60` (ISR), which Next.js 16 removes when cacheComponents is on.
// No `images` config: menu photos are plain <img> from Onttle's signed URLs, which expire and must not be
// kept in an image optimizer cache.
const nextConfig: NextConfig = {
  basePath: BASE_PATH,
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
