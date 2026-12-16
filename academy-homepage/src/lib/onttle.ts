import "server-only";

import { BASE_PATH } from "./base-path";

/**
 * All Onttle REST API calls live in this module.
 * - Server only: importing it from a client component fails the build (server-only). The browser never calls Onttle.
 * - Every call sends the secret key (sk-proj_…) in X-Onttle-Key.
 * - Paths follow the 008-academy-homepage project's OpenAPI spec. Tables are addressed by their slug:
 *   GET  /variables                       [{ key, value, description }]
 *   GET  /categories                      [{ id, name, categories_values: [{ id, name }] }]
 *   GET  /tables/teachers                 { list, pagination }
 *   GET  /tables/classes                  { list, pagination }
 *   GET  /tables/classes/{slug}           one row with seo_title / seo_description / seo_image (language=en: strings)
 *   GET  /tables/class-sessions           { list, pagination }
 *   GET  /tables/teachers/{id}            one row (fresh photo URL for /photo/[id])
 *   GET  /tables/inquiries?fields=created_at   today's count only: no column of a request is ever read
 *   POST /tables/inquiries                one trial lesson request
 * - Reads are cached for 60 seconds, the same as the pages' `revalidate`. The owner's edits in the dashboard send no
 *   webhook, so this is how they reach the site: within about a minute, without a redeploy.
 * - A REFERENCE column holds only the id of the linked row, never the row. Classes, teachers and sessions are read as
 *   three lists and joined here by id (joinAcademy).
 * - A read that fails returns null and logs the method, path and status only (never the key or a body), so the page
 *   can replace just that section.
 * - Nothing here returns an inquiry row: countInquiriesToday gives a number, createInquiry gives true or false.
 */

const REVALIDATE_SECONDS = 60;

const TABLES = {
  teachers: "teachers",
  classes: "classes",
  sessions: "class-sessions",
  inquiries: "inquiries",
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

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  /** false: never cached (the inquiry count and the write). Default: cached for 60 seconds. */
  cache?: boolean;
}

async function onttle<T>(path: string, { method = "GET", body, cache = true }: RequestOptions = {}): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    method,
    headers: {
      "X-Onttle-Key": env("ONTTLE_API_KEY"),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    ...(cache && method === "GET" ? { next: { revalidate: REVALIDATE_SECONDS } } : { cache: "no-store" as const }),
  });
  // The path without its query, and the status. The response body is not read on failure: it can echo input.
  if (!res.ok) throw new OnttleError(res.status, `Onttle ${method} ${path.split("?")[0]} → ${res.status}`);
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
async function readAll<T>(table: string, query: Record<string, string> = {}): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; ; page++) {
    const params = new URLSearchParams({ ...query, page: String(page), size: "100" });
    const res = await onttle<ListResponse<T>>(`/tables/${table}?${params}`);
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

interface Thumbnail {
  presigned_url?: string;
  width?: number;
}

interface ProjectFile {
  id: string;
  description?: string | null;
  presigned_url?: string;
  thumbnails?: Thumbnail[];
}

/** The generated types say `{ tableId, uuid }`; the id alone is accepted too. Never the linked row itself. */
type Reference = string | { uuid?: string } | null | undefined;

const first = <T,>(value: T | T[] | null | undefined): T | null =>
  Array.isArray(value) ? (value[0] ?? null) : (value ?? null);

/** A CATEGORY column arrives as an array even for a single value: the first element is the value. */
const category = (value: Category | Category[] | null | undefined): Category | null => {
  const c = first(value);
  return c && typeof c.id === "string" ? { id: c.id, name: c.name } : null;
};

function refId(value: Reference | Reference[]): string | null {
  const ref = first(value);
  if (typeof ref === "string") return ref || null;
  return ref && typeof ref.uuid === "string" ? ref.uuid : null;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null);

/** The smallest thumbnail at least `minWidth` px wide, else the original. */
function fileUrl(file: ProjectFile | null, minWidth: number): string | null {
  if (!file) return null;
  const thumbs = (file.thumbnails ?? [])
    .filter((t): t is Required<Thumbnail> => Boolean(t.presigned_url) && typeof t.width === "number")
    .sort((a, b) => a.width - b.width);
  return thumbs.find((t) => t.width >= minWidth)?.presigned_url ?? file.presigned_url ?? null;
}

/**
 * This app's own photo URL (`/photo/<row id>`), never Onttle's signed URL. The signed URL expires in 5 minutes and an
 * ISR page (or a link preview that kept the og:image address) can be older, so pages only link to the route handler.
 */
const photoPath = (rowId: string) => `${BASE_PATH}/photo/${encodeURIComponent(rowId)}`;

// ---------- Variables ----------

interface RawVariable {
  key: string;
  value: unknown;
  description: string | null;
}

export type AcademyVariables = Partial<
  Record<
    | "academy_name"
    | "tagline"
    | "phone"
    | "address"
    | "directions"
    | "parking"
    | "office_hours"
    | "notice_banner"
    | "trial_lesson_note"
    | "map_url"
    | "instagram_url",
    string
  >
>;

/** Every variable as { key: value }. An empty value (null) counts as missing: the key is left out. */
export function getVariables(): Promise<AcademyVariables | null> {
  return safely("getVariables", async () => {
    const list = await onttle<RawVariable[]>("/variables");
    const entries = list
      .map((v) => [v.key, v.value == null ? "" : String(v.value).trim()] as const)
      .filter(([, value]) => value !== "");
    return Object.fromEntries(entries) as AcademyVariables;
  });
}

// ---------- Categories ----------

interface RawCategoryGroup {
  id: string;
  name: string;
  categories_values: Category[];
}

export interface Categories {
  /** Tab order of /classes */
  instruments: Category[];
  /** Choices of the trial form */
  ageGroups: Category[];
  /** "New", "Contacted", …: a new request is saved with the id of "New" */
  inquiryStatuses: Category[];
}

/** The values of each category, in the order set in the dashboard. */
export function getCategories(): Promise<Categories | null> {
  return safely("getCategories", async () => {
    const groups = await onttle<RawCategoryGroup[]>("/categories");
    const values = (name: string) =>
      (groups.find((g) => g.name === name)?.categories_values ?? []).map(({ id, name }) => ({ id, name }));
    return {
      instruments: values("Instrument"),
      ageGroups: values("Age group"),
      inquiryStatuses: values("Inquiry status"),
    };
  });
}

// ---------- Teachers ----------

interface RawTeacher {
  id: string;
  slug?: string | null;
  data: {
    name?: string | null;
    role_title?: string | null;
    bio?: string | null;
    photo?: ProjectFile | ProjectFile[] | null;
    instrument?: Category | Category[] | null;
    sort_order?: number | null;
  };
}

export interface Teacher {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  bio: string;
  /** `/photo/<id>` or null (the page then draws the initials) */
  photoUrl: string | null;
  instrument: Category | null;
  sortOrder: number;
}

function toTeacher(row: RawTeacher): Teacher {
  const d = row.data;
  return {
    id: row.id,
    slug: row.slug || row.id,
    name: text(d.name) || "Teacher",
    roleTitle: text(d.role_title),
    bio: text(d.bio),
    photoUrl: first(d.photo) ? photoPath(row.id) : null,
    instrument: category(d.instrument),
    sortOrder: num(d.sort_order) ?? Number.MAX_SAFE_INTEGER,
  };
}

/** Every published teacher, sort_order ascending. */
export function getTeachers(): Promise<Teacher[] | null> {
  return safely("getTeachers", async () => {
    const rows = await readAll<RawTeacher>(TABLES.teachers, { sort: "sort_order:asc" });
    return rows.map(toTeacher).sort((a, b) => a.sortOrder - b.sortOrder);
  });
}

// ---------- Classes ----------

interface RawClass {
  id: string;
  slug?: string | null;
  /** A string with language=en, else an object keyed by language */
  seo_title?: string | Record<string, string | null> | null;
  seo_description?: string | Record<string, string | null> | null;
  seo_image?: ProjectFile | null;
  data: {
    title?: string | null;
    summary?: string | null;
    description?: { html?: string; plain?: string } | null;
    instrument?: Category | Category[] | null;
    level?: Category | Category[] | null;
    age_group?: Category | Category[] | null;
    monthly_fee?: number | null;
    lessons_per_week?: number | null;
    capacity?: number | null;
    enrollment_status?: Category | Category[] | null;
    sort_order?: number | null;
    teacher?: Reference | Reference[];
  };
}

export interface AcademyClass {
  id: string;
  slug: string;
  title: string;
  summary: string;
  instrument: Category | null;
  level: Category | null;
  ageGroup: Category | null;
  monthlyFee: number | null;
  lessonsPerWeek: number | null;
  capacity: number | null;
  enrollmentStatus: Category | null;
  sortOrder: number;
  /** REFERENCE → teachers: the teacher row's id only */
  teacherId: string | null;
}

export interface ClassDetail extends AcademyClass {
  /** EDITOR column as HTML */
  descriptionHtml: string;
  /** Empty when the owner left the SEO tab empty: the page falls back to title / summary / the default image */
  seoTitle: string;
  seoDescription: string;
  /** `/photo/<class id>` or null */
  seoImageUrl: string | null;
}

const LANGUAGE = "en";

const localized = (value: RawClass["seo_title"]) => (typeof value === "string" ? text(value) : text(value?.[LANGUAGE]));

function toClass(row: RawClass): AcademyClass {
  const d = row.data;
  return {
    id: row.id,
    slug: row.slug || row.id,
    title: text(d.title) || "Class",
    summary: text(d.summary),
    instrument: category(d.instrument),
    level: category(d.level),
    ageGroup: category(d.age_group),
    monthlyFee: num(d.monthly_fee),
    lessonsPerWeek: num(d.lessons_per_week),
    capacity: num(d.capacity),
    enrollmentStatus: category(d.enrollment_status),
    sortOrder: num(d.sort_order) ?? Number.MAX_SAFE_INTEGER,
    teacherId: refId(d.teacher),
  };
}

/** Every published class, sort_order ascending, all pages. */
export function getClasses(): Promise<AcademyClass[] | null> {
  return safely("getClasses", async () => {
    const rows = await readAll<RawClass>(TABLES.classes, { sort: "sort_order:asc", language: LANGUAGE });
    return rows.map(toClass).sort((a, b) => a.sortOrder - b.sortOrder);
  });
}

/**
 * One class by slug, with its SEO fields. "missing" when Onttle answers 404 (no such slug, or not published); null
 * when the call failed for another reason, so the page can tell "not found" from "couldn't load".
 */
export async function getClass(slug: string): Promise<ClassDetail | "missing" | null> {
  try {
    const row = await onttle<RawClass>(`/tables/${TABLES.classes}/${encodeURIComponent(slug)}?language=${LANGUAGE}`);
    return {
      ...toClass(row),
      descriptionHtml: row.data.description?.html ?? "",
      seoTitle: localized(row.seo_title),
      seoDescription: localized(row.seo_description),
      seoImageUrl: row.seo_image ? photoPath(row.id) : null,
    };
  } catch (error) {
    if (error instanceof OnttleError && error.status === 404) return "missing";
    return safely("getClass", () => Promise.reject(error));
  }
}

// ---------- Class sessions (weekly timetable) ----------

interface RawSession {
  id: string;
  data: {
    day_of_week?: number | null;
    start_time?: string | null;
    end_time?: string | null;
    room?: string | null;
    class?: Reference | Reference[];
  };
}

export interface Session {
  id: string;
  /** 0 = Sunday … 6 = Saturday */
  dayOfWeek: number;
  /** "16:00" */
  start: string;
  end: string;
  room: string;
  /** REFERENCE → classes: the class row's id only */
  classId: string | null;
}

const bySlot = (a: Session, b: Session) => a.dayOfWeek - b.dayOfWeek || a.start.localeCompare(b.start);

/** Every published session, by day then start time. Rows without a valid day are skipped. */
export function getSessions(): Promise<Session[] | null> {
  return safely("getSessions", async () => {
    const sort = JSON.stringify([
      { i: "day_of_week", o: "asc" },
      { i: "start_time", o: "asc" },
    ]);
    const rows = await readAll<RawSession>(TABLES.sessions, { sort });
    return rows
      .map(({ id, data: d }) => ({
        id,
        dayOfWeek: num(d.day_of_week) ?? -1,
        start: text(d.start_time),
        end: text(d.end_time),
        room: text(d.room),
        classId: refId(d.class),
      }))
      .filter((s) => Number.isInteger(s.dayOfWeek) && s.dayOfWeek >= 0 && s.dayOfWeek <= 6)
      .sort(bySlot);
  });
}

// ---------- Joining by id ----------

export interface ClassWithRelations extends AcademyClass {
  teacher: Teacher | null;
  sessions: Session[];
}

export interface SessionWithClass extends Session {
  class: ClassWithRelations;
}

export interface TeacherWithClasses extends Teacher {
  classes: AcademyClass[];
}

export interface Academy {
  classes: ClassWithRelations[];
  teachers: TeacherWithClasses[];
  /** Sessions whose class exists and is published, by day then start time */
  sessions: SessionWithClass[];
}

/** Attaches the teacher and the sessions to each class, by the ids in the REFERENCE columns. */
export function joinAcademy(classes: AcademyClass[], teachers: Teacher[], sessions: Session[]): Academy {
  const teacherById = new Map(teachers.map((t) => [t.id, t]));
  const joined = classes.map<ClassWithRelations>((c) => ({
    ...c,
    teacher: (c.teacherId && teacherById.get(c.teacherId)) || null,
    sessions: sessions.filter((s) => s.classId === c.id),
  }));
  const classById = new Map(joined.map((c) => [c.id, c]));
  return {
    classes: joined,
    teachers: teachers.map((t) => ({ ...t, classes: classes.filter((c) => c.teacherId === t.id) })),
    sessions: sessions.flatMap((s) => {
      const cls = s.classId ? classById.get(s.classId) : undefined;
      return cls ? [{ ...s, class: cls }] : [];
    }),
  };
}

/** The three lists, read together (3 calls, each cached 60 s) and joined. null when any of them failed. */
export async function getAcademy(): Promise<Academy | null> {
  const [classes, teachers, sessions] = await Promise.all([getClasses(), getTeachers(), getSessions()]);
  if (!classes || !teachers || !sessions) return null;
  return joinAcademy(classes, teachers, sessions);
}

// ---------- Photos ----------

/**
 * A fresh signed URL for /photo/[id]: the photo of the teacher with this id, else the SEO image of the class with this
 * id. Cached for 60 seconds; the URL Onttle returns lives 300 seconds, so a cached one has at least 4 minutes left.
 * Teacher photos use a thumbnail (≥ 480 px), SEO images one at least 1200 px wide (link previews).
 */
export async function getPhotoUrl(id: string): Promise<string | null> {
  const teachers = await getTeachers();
  if (teachers?.some((t) => t.id === id)) {
    return safely("getPhotoUrl", async () => {
      const row = await onttle<RawTeacher>(`/tables/${TABLES.teachers}/${encodeURIComponent(id)}`);
      return fileUrl(first(row.data.photo), 480);
    });
  }
  try {
    const row = await onttle<RawClass>(`/tables/${TABLES.classes}/${encodeURIComponent(id)}?language=${LANGUAGE}`);
    return fileUrl(row.seo_image ?? null, 1200);
  } catch (error) {
    if (error instanceof OnttleError && error.status === 404) return null;
    return safely("getPhotoUrl", () => Promise.reject(error));
  }
}

// ---------- Inquiries (trial lesson requests): secret key only, never cached ----------

/** YYYY-MM-DD in Asia/Seoul of an ISO time */
const seoulDate = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(iso),
  );

/**
 * How many requests were saved today (Asia/Seoul). Only `created_at` is asked for (`fields`), newest first, so no
 * name, contact or message leaves Onttle. Stops at the first row from an earlier day. null when the call failed.
 */
export function countInquiriesToday(todayKST: string): Promise<number | null> {
  return safely("countInquiriesToday", async () => {
    let count = 0;
    for (let page = 1; ; page++) {
      const params = new URLSearchParams({
        fields: "created_at",
        sort: "created_at:desc",
        page: String(page),
        size: "100",
      });
      const res = await onttle<ListResponse<{ created_at?: string }>>(`/tables/${TABLES.inquiries}?${params}`, {
        cache: false,
      });
      const today = res.list.filter((row) => row.created_at && seoulDate(row.created_at) === todayKST).length;
      count += today;
      if (today < res.list.length || res.list.length === 0 || page >= res.pagination.totalPages) break;
    }
    return count;
  });
}

export interface InquiryInput {
  name: string;
  /** Left out in demo mode: no contact is sent or stored */
  contact?: string;
  /** Category value id of "Age group" */
  ageGroupId?: string;
  /** Content id of the class row (a REFERENCE takes the id string) */
  classId?: string;
  preferredTime?: string;
  message?: string;
  /** Category value id of "New" in "Inquiry status" */
  statusId: string;
}

/**
 * Saves one request. Column values go at the top level of the body (not inside `data`); CATEGORY and REFERENCE take
 * ids. is_publish: true — a draft would not be returned by the list, so the daily count would miss it.
 * Returns only whether it was saved: the created row is not read, returned or logged.
 */
export async function createInquiry(input: InquiryInput): Promise<boolean> {
  const body: Record<string, unknown> = { name: input.name, status: input.statusId, is_publish: true };
  if (input.contact) body.contact = input.contact;
  if (input.ageGroupId) body.age_group = input.ageGroupId;
  if (input.classId) body.interested_class = input.classId;
  if (input.preferredTime) body.preferred_time = input.preferredTime;
  if (input.message) body.message = input.message;
  const saved = await safely("createInquiry", async () => {
    await onttle<unknown>(`/tables/${TABLES.inquiries}`, { method: "POST", body, cache: false });
    return true;
  });
  return saved === true;
}
