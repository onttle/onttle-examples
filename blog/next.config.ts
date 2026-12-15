import type { NextConfig } from "next";

// Public URL of this app (the gateway address, basePath included). Pages also answer on this app's own
// *.vercel.app address; the canonical Link header below points search engines at this URL instead.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? `https://example.onttle.com${"/blog"}`).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // Served under example.onttle.com/blog (the gateway proxies /blog/* to this app)
  basePath: "/blog",
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Allow only the s3_path domain returned by the Onttle files API
    remotePatterns: [{ protocol: "https", hostname: "file.onttle.com" }],
  },
  async redirects() {
    // A stand-alone deployment (for example from the Deploy button) has nothing at "/", because every page
    // is under the basePath. Send "/" to the blog. The gateway only proxies /blog/*, so it never reaches this.
    return [{ source: "/", destination: "/blog", basePath: false, permanent: false }];
  },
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
