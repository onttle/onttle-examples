import "server-only";

import { BASE_PATH } from "./base-path";

/**
 * All Onttle REST API calls live in this module.
 * - Server only: importing it from a client component fails the build (server-only). The browser never calls Onttle.
 * - Every call sends the secret key (sk-proj_…) in X-Onttle-Key.
 * - Paths follow the 009-agency-site project's OpenAPI spec. Tables are addressed by their slug:
 *   GET /variables                      [{ key, value, description }]
 *   GET /categories                     [{ id, name, categories_values: [{ id, name }] }]
 *   GET /tables/services                { list, pagination }
 *   GET /tables/case-studies            { list, pagination }
 *   GET /tables/case-studies/{slug}     one row with seo_title / seo_description / seo_image (language=en: strings)
 *   GET /tables/team-members            { list, pagination }
 *   GET /tables/testimonials            { list, pagination }
 * - This site only reads. It has no form and never writes to Onttle.
 * - Reads are cached for 60 seconds, the same as the pages' `revalidate`. The studio's edits in the dashboard send no
 *   webhook, so this is how they reach the site: within about a minute, without a redeploy.
 * - The public API returns published rows only. A draft case study is not on the site until it is published.
 * - A FILE column returns the file with a signed URL that expires in 5 minutes. Pages never print that URL: they link
 *   to this app's /file/<file id>, which redirects to a fresh one (getFileUrl).
 * - A REFERENCE column holds only the id of the linked row, never the row. Testimonials and case studies are read as
 *   two lists and matched here by id.
 * - A read that fails returns null and logs the method, path and status only (never the key or a body), so the page
 *   can replace just that section.
 */

const REVALIDATE_SECONDS = 60;
const LANGUAGE = "en";

const TABLES = {
  services: "services",
  caseStudies: "case-studies",
  team: "team-members",
  testimonials: "testimonials",
} as const;

// ---------- Shared fetch ----------

class OnttleError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "OnttleError";
  }
}

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} must be set`);
  return value;
}

function base() {
  // Accepts both https://api.onttle.com and https://api.onttle.com/v1
  const apiUrl = (process.env.ONTTLE_API_URL || "https://api.onttle.com").replace(/\/+$/, "").replace(/\/v1$/, "");
  return `${apiUrl}/v1/${env("ONTTLE_PROJECT_ID")}`;
}

/** `cache: false` is for signed file URLs only: a cached response could hold a URL that has already expired. */
async function onttle<T>(path: string, { cache = true }: { cache?: boolean } = {}): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    headers: { "X-Onttle-Key": env("ONTTLE_API_KEY") },
    ...(cache ? { next: { revalidate: REVALIDATE_SECONDS } } : { cache: "no-store" as const }),
  });
  // The path without its query, and the status. The response body is not read on failure.
  if (!res.ok) throw new OnttleError(res.status, `Onttle GET ${path.split("?")[0]} → ${res.status}`);
  return (await res.json()) as T;
}

/** Runs a call and turns any failure into null, logging only what is safe to log. */
async function safely<T>(label: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    // The message and the network cause (e.g. ECONNRESET) only: never the URL's query, the key or a body.
    const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : "";
    const message = error instanceof Error ? `${error.message}${cause}` : "unknown error";
    console.error(`[onttle] ${label} failed: ${message}`);
    return null;
  }
}

interface ListResponse<T> {
  list: T[];
  pagination: { page: number; size: number; total: number; totalPages: number };
}

/** Reads every page, 100 rows (the maximum `size`) at a time, until totalPages. */
async function readAll<T>(table: string, query: Record<string, string> = {}, cache = true): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; ; page++) {
    const params = new URLSearchParams({ ...query, page: String(page), size: "100" });
    const res = await onttle<ListResponse<T>>(`/tables/${table}?${params}`, { cache });
    all.push(...res.list);
    if (res.list.length === 0 || page >= res.pagination.totalPages) break;
  }
  return all;
}

// ---------- Column shapes ----------

export interface Category {
  id: string;
  name: string;
}

interface FileThumbnail {
  presigned_url?: string;
  width?: number;
}

interface ProjectFile {
  id: string;
  name?: string;
  description?: string | null;
  description_generated?: string | null;
  meta?: { width?: number | null; height?: number | null } | null;
  presigned_url?: string;
  thumbnails?: FileThumbnail[];
}

/** The generated types say `{ tableId, uuid }`; the id alone is accepted too. Never the linked row itself. */
type Reference = string | { uuid?: string } | null | undefined;

const list = <T,>(value: T | T[] | null | undefined): T[] => (Array.isArray(value) ? value : value ? [value] : []);
const first = <T,>(value: T | T[] | null | undefined): T | null => list(value)[0] ?? null;

/** A CATEGORY column arrives as an array, for a single value too. */
const categories = (value: Category | Category[] | null | undefined): Category[] =>
  list(value)
    .filter((c) => c && typeof c.id === "string")
    .map(({ id, name }) => ({ id, name }));

function refId(value: Reference | Reference[]): string | null {
  const ref = first(value);
  if (typeof ref === "string") return ref || null;
  return ref && typeof ref.uuid === "string" ? ref.uuid : null;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null);

// ---------- Images ----------

/** What a page needs to draw one image. `src` is this app's /file/<id>, never Onttle's signed URL. */
export interface Image {
  id: string;
  src: string;
  /** Pixel size from the file's metadata, so the browser can reserve the space. null when Onttle has none. */
  width: number | null;
  height: number | null;
  /** The file's description in Onttle (written by a person, else generated). Empty when there is none. */
  alt: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toImage(file: ProjectFile | null | undefined): Image | null {
  if (!file || typeof file.id !== "string" || !UUID.test(file.id)) return null;
  return {
    id: file.id,
    src: `${BASE_PATH}/file/${file.id}`,
    width: num(file.meta?.width),
    height: num(file.meta?.height),
    alt: text(file.description) || text(file.description_generated),
  };
}

/** `src` for a smaller rendition: /file/<id>?w=<least width in px>. Falls back to the original when no thumbnail fits. */
export const sized = (image: Image, minWidth: number) => `${image.src}?w=${minWidth}`;

// ---------- Variables ----------

interface RawVariable {
  key: string;
  value: unknown;
  description: string | null;
}

export type StudioVariables = Partial<
  Record<
    | "studio_name"
    | "tagline"
    | "intro"
    | "contact_email"
    | "phone"
    | "address"
    | "founded_year"
    | "cta_title"
    | "cta_note"
    | "instagram_url",
    string
  >
>;

/** Every variable as { key: value }. An empty value (null) counts as missing: the key is left out. */
export function getVariables(): Promise<StudioVariables | null> {
  return safely("getVariables", async () => {
    const variables = await onttle<RawVariable[]>("/variables");
    const entries = variables
      .map((v) => [v.key, v.value == null ? "" : String(v.value).trim()] as const)
      .filter(([, value]) => value !== "");
    return Object.fromEntries(entries) as StudioVariables;
  });
}

// ---------- Categories ----------

interface RawCategoryGroup {
  id: string;
  name: string;
  categories_values: Category[];
}

export interface Categories {
  /** Tab order of /work */
  services: Category[];
  industries: Category[];
}

/** The values of each category, in the order set in the dashboard. */
export function getCategories(): Promise<Categories | null> {
  return safely("getCategories", async () => {
    const groups = await onttle<RawCategoryGroup[]>("/categories");
    const values = (name: string) =>
      (groups.find((g) => g.name === name)?.categories_values ?? []).map(({ id, name }) => ({ id, name }));
    return { services: values("Service"), industries: values("Industry") };
  });
}

// ---------- Services ----------

interface RawService {
  id: string;
  slug?: string | null;
  data: {
    title?: string | null;
    summary?: string | null;
    description?: { html?: string } | null;
    service?: Category | Category[] | null;
    starting_price?: string | null;
    sort_order?: number | null;
  };
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  summary: string;
  /** EDITOR column as HTML */
  descriptionHtml: string;
  /** The value of the "Service" category this row describes. Case studies carry the same values. */
  category: Category | null;
  startingPrice: string;
  sortOrder: number;
}

/** Every published service, sort_order ascending. */
export function getServices(): Promise<Service[] | null> {
  return safely("getServices", async () => {
    const rows = await readAll<RawService>(TABLES.services, { sort: "sort_order:asc", language: LANGUAGE });
    return rows
      .map(({ id, slug, data: d }) => ({
        id,
        slug: slug || id,
        title: text(d.title) || "Service",
        summary: text(d.summary),
        descriptionHtml: d.description?.html ?? "",
        category: categories(d.service)[0] ?? null,
        startingPrice: text(d.starting_price),
        sortOrder: num(d.sort_order) ?? Number.MAX_SAFE_INTEGER,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  });
}

// ---------- Case studies ----------

interface RawCaseStudy {
  id: string;
  slug?: string | null;
  /** A string with language=en, else an object keyed by language */
  seo_title?: string | Record<string, string | null> | null;
  seo_description?: string | Record<string, string | null> | null;
  seo_image?: ProjectFile | null;
  data: {
    title?: string | null;
    client_name?: string | null;
    summary?: string | null;
    body?: { html?: string } | null;
    cover?: ProjectFile | ProjectFile[] | null;
    gallery?: ProjectFile | ProjectFile[] | null;
    services?: Category | Category[] | null;
    industry?: Category | Category[] | null;
    year?: number | null;
    result_metric?: string | null;
    live_url?: string | null;
    featured?: boolean | null;
    sort_order?: number | null;
  };
}

export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  summary: string;
  cover: Image | null;
  /** CATEGORY (multiple): one case can carry several services */
  services: Category[];
  industry: Category | null;
  year: number | null;
  resultMetric: string;
  featured: boolean;
  sortOrder: number;
}

export interface CaseStudyDetail extends CaseStudy {
  /** EDITOR column as HTML */
  bodyHtml: string;
  /** FILE (multiple): in the order set in the dashboard. Empty when the case has none. */
  gallery: Image[];
  liveUrl: string;
  /** Empty when the SEO tab was left empty: the page falls back to title / summary / cover / the default image */
  seoTitle: string;
  seoDescription: string;
  seoImage: Image | null;
}

const localized = (value: RawCaseStudy["seo_title"]) =>
  typeof value === "string" ? text(value) : text(value?.[LANGUAGE]);

function toCaseStudy(row: RawCaseStudy): CaseStudy {
  const d = row.data;
  return {
    id: row.id,
    slug: row.slug || row.id,
    title: text(d.title) || "Case study",
    clientName: text(d.client_name),
    summary: text(d.summary),
    cover: toImage(first(d.cover)),
    services: categories(d.services),
    industry: categories(d.industry)[0] ?? null,
    year: num(d.year),
    resultMetric: text(d.result_metric),
    featured: d.featured === true,
    sortOrder: num(d.sort_order) ?? Number.MAX_SAFE_INTEGER,
  };
}

// The list leaves out `body` and `gallery`: cards do not show them, and only the detail page reads them.
const CASE_LIST_FIELDS = "title,client_name,summary,cover,services,industry,year,result_metric,featured,sort_order";

/** Every published case study, sort_order ascending, all pages. */
export function getCaseStudies(): Promise<CaseStudy[] | null> {
  return safely("getCaseStudies", async () => {
    const rows = await readAll<RawCaseStudy>(TABLES.caseStudies, {
      sort: "sort_order:asc",
      language: LANGUAGE,
      fields: CASE_LIST_FIELDS,
    });
    return rows.map(toCaseStudy).sort((a, b) => a.sortOrder - b.sortOrder);
  });
}

/**
 * One case study by slug, with its body, gallery and SEO fields. "missing" when Onttle answers 404 (no such slug, or
 * not published); null when the call failed for another reason, so the page can tell "not found" from "couldn't load".
 */
export async function getCaseStudy(slug: string): Promise<CaseStudyDetail | "missing" | null> {
  try {
    const row = await onttle<RawCaseStudy>(
      `/tables/${TABLES.caseStudies}/${encodeURIComponent(slug)}?language=${LANGUAGE}`,
    );
    return {
      ...toCaseStudy(row),
      bodyHtml: row.data.body?.html ?? "",
      gallery: list(row.data.gallery)
        .map(toImage)
        .filter((image): image is Image => image !== null),
      liveUrl: text(row.data.live_url),
      seoTitle: localized(row.seo_title),
      seoDescription: localized(row.seo_description),
      seoImage: toImage(row.seo_image),
    };
  } catch (error) {
    if (error instanceof OnttleError && error.status === 404) return "missing";
    return safely("getCaseStudy", () => Promise.reject(error));
  }
}

// ---------- Team ----------

interface RawTeamMember {
  id: string;
  data: {
    name?: string | null;
    role_title?: string | null;
    bio?: string | null;
    photo?: ProjectFile | ProjectFile[] | null;
    sort_order?: number | null;
  };
}

export interface TeamMember {
  id: string;
  name: string;
  roleTitle: string;
  bio: string;
  /** null: the page draws the initials */
  photo: Image | null;
  sortOrder: number;
}

/** Every published team member, sort_order ascending. */
export function getTeam(): Promise<TeamMember[] | null> {
  return safely("getTeam", async () => {
    const rows = await readAll<RawTeamMember>(TABLES.team, { sort: "sort_order:asc", language: LANGUAGE });
    return rows
      .map(({ id, data: d }) => ({
        id,
        name: text(d.name) || "Team member",
        roleTitle: text(d.role_title),
        bio: text(d.bio),
        photo: toImage(first(d.photo)),
        sortOrder: num(d.sort_order) ?? Number.MAX_SAFE_INTEGER,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  });
}

// ---------- Testimonials ----------

interface RawTestimonial {
  id: string;
  data: {
    quote?: string | null;
    author_name?: string | null;
    author_title?: string | null;
    sort_order?: number | null;
    case_study?: Reference | Reference[];
  };
}

export interface Testimonial {
  id: string;
  quote: string;
  authorName: string;
  authorTitle: string;
  sortOrder: number;
  /** REFERENCE → case_studies: the case study row's id only. null for a testimonial about no particular case. */
  caseStudyId: string | null;
}

/** Every published testimonial, sort_order ascending. Rows without a quote are skipped. */
export function getTestimonials(): Promise<Testimonial[] | null> {
  return safely("getTestimonials", async () => {
    const rows = await readAll<RawTestimonial>(TABLES.testimonials, { sort: "sort_order:asc", language: LANGUAGE });
    return rows
      .map(({ id, data: d }) => ({
        id,
        quote: text(d.quote),
        authorName: text(d.author_name),
        authorTitle: text(d.author_title),
        sortOrder: num(d.sort_order) ?? Number.MAX_SAFE_INTEGER,
        caseStudyId: refId(d.case_study),
      }))
      .filter((t) => t.quote !== "")
      .sort((a, b) => a.sortOrder - b.sortOrder);
  });
}

// ---------- Signed file URLs (for /file/[id]) ----------

/**
 * Every file this site shows, by file id: covers, galleries and SEO images of case studies, and team photos.
 * Read without the fetch cache and kept in memory for 60 seconds by its own clock. The fetch cache is not used here
 * because it may hand back an old response while it refreshes, and a signed URL in an old response is already dead.
 * A URL from this map is at most 60 seconds old, so it has at least 4 of its 5 minutes left.
 * Only files attached to published rows are in the map: /file/<id> cannot be used to reach any other file.
 */
let fileMap: { at: number; files: Promise<Map<string, ProjectFile>> } | null = null;

function readFiles(): Promise<Map<string, ProjectFile>> {
  const now = Date.now();
  if (fileMap && now - fileMap.at < REVALIDATE_SECONDS * 1000) return fileMap.files;
  const files = (async () => {
    const [cases, team] = await Promise.all([
      readAll<RawCaseStudy>(TABLES.caseStudies, { fields: "cover,gallery" }, false),
      readAll<RawTeamMember>(TABLES.team, { fields: "photo" }, false),
    ]);
    const all = [
      ...cases.flatMap((row) => [...list(row.data.cover), ...list(row.data.gallery), ...list(row.seo_image)]),
      ...team.flatMap((row) => list(row.data.photo)),
    ];
    return new Map(all.filter((file) => file && typeof file.id === "string").map((file) => [file.id, file]));
  })();
  fileMap = { at: now, files };
  // A failed read is not kept: the next request tries again.
  files.catch(() => {
    if (fileMap?.files === files) fileMap = null;
  });
  return files;
}

/**
 * A fresh signed URL of one file: the smallest thumbnail at least `minWidth` px wide when the project has thumbnail
 * presets, else the original. null when no published row shows this file, or the read failed.
 */
export function getFileUrl(id: string, minWidth?: number): Promise<string | null> {
  return safely("getFileUrl", async () => {
    const file = (await readFiles()).get(id);
    if (!file) return null;
    if (minWidth) {
      const thumbs = (file.thumbnails ?? [])
        .filter((t): t is Required<FileThumbnail> => Boolean(t.presigned_url) && typeof t.width === "number")
        .sort((a, b) => a.width - b.width);
      const fit = thumbs.find((t) => t.width >= minWidth);
      if (fit) return fit.presigned_url;
    }
    return file.presigned_url ?? null;
  });
}
