// Build step of the gateway (run by Vercel, see vercel.json): copies public/ to dist/ and, when
// NEXT_PUBLIC_GOOGLE_ANALYTICS_ID (a "G-…" GA4 measurement ID) is set in the deployment's environment, puts the
// Google Analytics tag in place of the <!-- analytics --> marker in index.html. Without the variable the marker
// is removed and no analytics load, so a copy of this repository never reports to someone else's property.
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const MARKER = "<!-- analytics -->";
const id = (process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID ?? "").trim();
if (id && !/^G-[A-Z0-9]+$/.test(id)) {
  throw new Error(`NEXT_PUBLIC_GOOGLE_ANALYTICS_ID must look like "G-XXXXXXXXXX", got "${id}"`);
}

const dir = new URL(".", import.meta.url);
const out = new URL("dist/", dir);
rmSync(out, { recursive: true, force: true });
cpSync(new URL("public/", dir), out, { recursive: true });

const file = new URL("index.html", out);
const html = readFileSync(file, "utf8");
if (!html.includes(MARKER)) throw new Error(`public/index.html has no ${MARKER} marker`);
const tag = id
  ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`
  : "";
writeFileSync(file, html.replace(MARKER, tag));
console.log(id ? `Google Analytics tag added (${id})` : "No NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: built without analytics");
