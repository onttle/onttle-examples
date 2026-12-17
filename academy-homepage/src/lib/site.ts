import { BASE_PATH } from "./base-path";

/** Public URL of the site, basePath included, no trailing slash. Absolute URLs in metadata are built from it. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? `https://example.onttle.com${BASE_PATH}` : `http://localhost:3000${BASE_PATH}`)
).replace(/\/+$/, "");

/** "true" on the public demo: the trial form has no contact field and no contact is saved. */
export const DEMO_MODE = process.env.DEMO_MODE === "true";
