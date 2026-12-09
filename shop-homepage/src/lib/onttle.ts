import "server-only";

import { BASE_PATH } from "./base-path";
import { addDays } from "./today";

/**
 * All Onttle REST API calls live in this module.
 * - Server only: importing it from a client component fails the build (server-only). The browser never calls Onttle.
 * - Every call sends the secret key (sk-proj_…) in X-Onttle-Key.
 * - Paths follow the 007-shop-homepage project's OpenAPI spec. Tables are addressed by their slug:
 *   GET /variables                     [{ key, value, description }]
 *   GET /categories                    [{ id, name, categories_values: [{ id, name }] }]
 *   GET /tables/menu-items             { list, pagination }; data.menu_category is [{ id, name }] (an array)
 *   GET /tables/notices                { list, pagination }; data.body is { json, html, markdown, plain }
 *   GET /tables/business-hours         { list, pagination }
 *   GET /tables/menu-items/{id}        one row (fresh photo URL for /menu-photo/[id])
 * - Every fetch is cached for 60 seconds, the same as the pages' `revalidate`. The owner's edits in the dashboard send
 *   no webhook, so this is how they reach the site: within about a minute, without a redeploy.
 * - Read-only: this module makes no POST / PUT / DELETE call.
 * - A function that fails returns null and logs the method, path and status only (never the key or the body), so the
 *   page can replace just that section.
 */

const REVALIDATE_SECONDS = 60;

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

async function onttle<T>(path: string): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    headers: { "X-Onttle-Key": env("ONTTLE_API_KEY") },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new OnttleError(res.status, `Onttle GET ${path.split("?")[0]} → ${res.status}`);
  return (await res.json()) as T;
}

/** Runs a read and turns any failure into null, logging only what is safe to log. */
async function safely<T>(label: string, read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    // The message and the network cause (e.g. ECONNRESET) only: never the URL's query, the key or a response body.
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

type Filter = { i: string; w: string; v: unknown };

function listQuery({ sort, filter, op }: { sort?: string; filter?: Filter[]; op?: "AND" | "OR" }) {
  const params = new URLSearchParams();
  if (sort) params.set("sort", sort);
  if (filter?.length) params.set("filter", JSON.stringify(filter));
  if (op) params.set("op", op);
  return params;
}

/** Reads every page, 100 rows (the maximum `size`) at a time, until totalPages. */
async function readAll<T>(table: string, query: URLSearchParams = new URLSearchParams()): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; ; page++) {
    const params = new URLSearchParams(query);
    params.set("page", String(page));
    params.set("size", "100");
    const res = await onttle<ListResponse<T>>(`/tables/${table}?${params}`);
    all.push(...res.list);
    if (res.list.length === 0 || page >= res.pagination.totalPages) break;
  }
  return all;
}

// ---------- Variables ----------

interface RawVariable {
  key: string;
  value: unknown;
  description: string | null;
}

export type ShopVariables = Partial<
  Record<
    | "shop_name"
    | "shop_tagline"
    | "phone"
    | "address"
    | "directions"
    | "parking"
    | "map_url"
    | "instagram_url"
    | "holiday_notice"
    | "hours_note",
    string
  >
>;

/** Every variable as { key: value }. An empty value counts as missing: the key is left out. */
export function getVariables(): Promise<ShopVariables | null> {
  return safely("getVariables", async () => {
    const list = await onttle<RawVariable[]>("/variables");
    const entries = list
      .map((v) => [v.key, v.value == null ? "" : String(v.value).trim()] as const)
      .filter(([, value]) => value !== "");
    return Object.fromEntries(entries) as ShopVariables;
  });
}

// ---------- Categories ----------

export interface Category {
  id: string;
  name: string;
}

interface RawCategoryGroup {
  id: string;
  name: string;
  categories_values: Category[];
}

const MENU_CATEGORY = "Menu category";

/** The values of "Menu category", in the order set in the dashboard (the menu tab order). */
export function getCategories(): Promise<Category[] | null> {
  return safely("getCategories", async () => {
    const groups = await onttle<RawCategoryGroup[]>("/categories");
    const group = groups.find((g) => g.name === MENU_CATEGORY);
    return group ? group.categories_values.map(({ id, name }) => ({ id, name })) : [];
  });
}

// ---------- Menu ----------

interface Thumbnail {
  presigned_url?: string;
  width?: number;
}

interface ProjectFile {
  id: string;
  name?: string;
  description?: string | null;
  description_generated?: string | null;
  presigned_url?: string;
  thumbnails?: Thumbnail[];
}

interface RawMenuItem {
  id: string;
  data: {
    name?: string | null;
    description?: string | null;
    price?: number | null;
    photo?: ProjectFile | ProjectFile[] | null;
    menu_category?: Category | Category[] | null;
    is_signature?: boolean | null;
    is_sold_out?: boolean | null;
    sort_order?: number | null;
  };
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number | null;
  /**
   * This app's own photo URL (`/menu-photo/<row id>`), never Onttle's signed URL. The signed URL expires in 5 minutes,
   * and an ISR page can be older than that when it is served stale after a quiet spell, so the page only links to the
   * route handler, which asks Onttle for a fresh URL and redirects to it.
   */
  photoUrl: string | null;
  photoAlt: string;
  category: Category | null;
  isSignature: boolean;
  isSoldOut: boolean;
  sortOrder: number;
}

const first = <T,>(value: T | T[] | null | undefined): T | null =>
  Array.isArray(value) ? (value[0] ?? null) : (value ?? null);

/** The smallest thumbnail at least 480 px wide, else the original. */
function photoUrl(file: ProjectFile | null): string | null {
  if (!file) return null;
  const thumbs = (file.thumbnails ?? [])
    .filter((t): t is Required<Thumbnail> => Boolean(t.presigned_url) && typeof t.width === "number")
    .sort((a, b) => a.width - b.width);
  return thumbs.find((t) => t.width >= 480)?.presigned_url ?? file.presigned_url ?? null;
}

function toMenuItem(row: RawMenuItem): MenuItem {
  const d = row.data;
  const photo = first(d.photo);
  const name = d.name?.trim() || "Untitled";
  return {
    id: row.id,
    name,
    description: d.description?.trim() ?? "",
    price: typeof d.price === "number" ? d.price : null,
    photoUrl: photo ? `${BASE_PATH}/menu-photo/${encodeURIComponent(row.id)}` : null,
    photoAlt: photo?.description?.trim() || name,
    // Arrives as an array even for a single value: the first element is the category.
    category: first(d.menu_category),
    isSignature: d.is_signature === true,
    isSoldOut: d.is_sold_out === true,
    sortOrder: typeof d.sort_order === "number" ? d.sort_order : Number.MAX_SAFE_INTEGER,
  };
}

const MENU_SORT = "sort_order:asc";

/**
 * A fresh signed URL of one menu item's photo (item endpoint), or null. Cached for 60 seconds: the URL Onttle returns
 * lives 300 seconds, so a cached one still has at least 4 minutes left.
 */
export function getMenuPhotoUrl(id: string): Promise<string | null> {
  return safely("getMenuPhotoUrl", async () => {
    const row = await onttle<RawMenuItem>(`/tables/menu-items/${encodeURIComponent(id)}`);
    return photoUrl(first(row.data.photo));
  });
}

/** Every published menu item, sort_order ascending, all pages. */
export function getMenuItems(): Promise<MenuItem[] | null> {
  return safely("getMenuItems", async () => {
    const rows = await readAll<RawMenuItem>("menu-items", listQuery({ sort: MENU_SORT }));
    return rows.map(toMenuItem);
  });
}

/** Menu items with is_signature on (BOOLEAN filter `is`), sort_order ascending. */
export function getSignatureMenu(): Promise<MenuItem[] | null> {
  return safely("getSignatureMenu", async () => {
    const rows = await readAll<RawMenuItem>(
      "menu-items",
      listQuery({ sort: MENU_SORT, filter: [{ i: "is_signature", w: "is", v: true }] }),
    );
    // The API already filtered; this keeps the page right if a filter is ever ignored.
    return rows.map(toMenuItem).filter((item) => item.isSignature);
  });
}

// ---------- Notices ----------

interface RawNotice {
  id: string;
  slug: string | null;
  data: {
    title?: string | null;
    body?: { html?: string; plain?: string } | null;
    is_pinned?: boolean | null;
    starts_on?: string | null;
    ends_on?: string | null;
  };
}

export interface Notice {
  id: string;
  slug: string;
  title: string;
  html: string;
  plain: string;
  isPinned: boolean;
  startsOn: string | null;
  endsOn: string | null;
}

const dateOnly = (value: string | null | undefined) => (value ? value.slice(0, 10) : null);

function toNotice(row: RawNotice): Notice {
  const d = row.data;
  return {
    id: row.id,
    slug: row.slug || row.id,
    title: d.title?.trim() || "Notice",
    html: d.body?.html ?? "",
    plain: d.body?.plain ?? "",
    isPinned: d.is_pinned === true,
    startsOn: dateOnly(d.starts_on),
    endsOn: dateOnly(d.ends_on),
  };
}

/** starts_on <= today <= ends_on, where an empty date means no limit on that side. */
function isActive(notice: Notice, today: string) {
  return (!notice.startsOn || notice.startsOn <= today) && (!notice.endsOn || notice.endsOn >= today);
}

/** Pinned first, then the latest start date. */
function byPinnedThenStart(a: Notice, b: Notice) {
  if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
  return (b.startsOn ?? "").localeCompare(a.startsOn ?? "");
}

/**
 * Notices on display today (YYYY-MM-DD in Asia/Seoul).
 * The API drops the ended ones (DATE filter: ends_on empty OR ends_on after yesterday, `op=OR`). The list API combines
 * all conditions with one operator, so "and starts_on is empty or on/before today" is checked here.
 */
export function getActiveNotices(todayKST: string): Promise<Notice[] | null> {
  return safely("getActiveNotices", async () => {
    const rows = await readAll<RawNotice>(
      "notices",
      listQuery({
        filter: [
          { i: "ends_on", w: "null", v: null },
          { i: "ends_on", w: "after", v: addDays(todayKST, -1) },
        ],
        op: "OR",
      }),
    );
    return rows
      .map(toNotice)
      .filter((n) => isActive(n, todayKST))
      .sort(byPinnedThenStart);
  });
}

/** One notice by slug. null when it does not exist, is outside its display dates, or the call failed. */
export async function getNotice(slug: string, todayKST: string): Promise<Notice | null> {
  const rows = await safely("getNotice", () =>
    onttle<ListResponse<RawNotice>>(
      `/tables/notices?${listQuery({ filter: [{ i: "slug", w: "equals", v: slug }] })}&size=1`,
    ),
  );
  const row = rows?.list[0];
  if (!row) return null;
  const notice = toNotice(row);
  return isActive(notice, todayKST) ? notice : null;
}

// ---------- Business hours ----------

interface RawBusinessHours {
  id: string;
  data: {
    day_of_week?: number | null;
    day_label?: string | null;
    open_time?: string | null;
    close_time?: string | null;
    is_closed?: boolean | null;
    note?: string | null;
  };
}

export interface BusinessHours {
  dayOfWeek: number;
  label: string;
  open: string | null;
  close: string | null;
  isClosed: boolean;
  note: string;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Seven entries, Sunday (0) to Saturday (6). Onttle's NUMBER column cannot be unique, so when two rows share a day the
 * first one (by day_of_week, then the API's order) wins. A day with no row comes back with no times.
 */
export function getBusinessHours(): Promise<BusinessHours[] | null> {
  return safely("getBusinessHours", async () => {
    const rows = await readAll<RawBusinessHours>("business-hours", listQuery({ sort: "day_of_week:asc" }));
    const byDay = new Map<number, BusinessHours>();
    for (const { data: d } of rows) {
      const day = d.day_of_week;
      if (typeof day !== "number" || day < 0 || day > 6 || byDay.has(day)) continue;
      byDay.set(day, {
        dayOfWeek: day,
        label: d.day_label?.trim() || DAY_NAMES[day],
        open: d.open_time?.trim() || null,
        close: d.close_time?.trim() || null,
        isClosed: d.is_closed === true,
        note: d.note?.trim() ?? "",
      });
    }
    return DAY_NAMES.map(
      (name, day) => byDay.get(day) ?? { dayOfWeek: day, label: name, open: null, close: null, isClosed: false, note: "" },
    );
  });
}
