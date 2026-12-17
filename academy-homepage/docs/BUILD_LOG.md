# BUILD_LOG — academy-homepage

A record for writing the post. Numbers and scenes are only what actually happened. `TODO` marks what is not filled in yet.

## Summary

| Item | Detail |
| --- | --- |
| Started | 2026-12-16 12:40 (KST) |
| Finished | 2026-12-16 (PR). Left: every check against the real REST API (steps 1, 5, 6 below), Vercel project and deploy, the recordings |
| Built with | Claude Code (cloud session in a Claude project thread) + the Onttle MCP server (account connection) |
| Onttle project | Onttle Examples workspace · `008-academy-homepage` (one language, en) |
| Next.js | 16.4.6, without Cache Components (same as shop-homepage: `export const revalidate = 60` needs it off) |
| Instructions | The plan doc "[Onttle 예제 기획서] Onttle로 만드는 학원 홈페이지 템플릿" (sections 3–7). Hoon: "예제 를 추가합니다." (add the example) |

**The app in this PR has not called the real REST API.** The cloud session had no secret key (Hoon: keys go into the local machine, by Hoon). The code follows the project's schema, API reference and generated types read through MCP, the docs, and what shop-homepage measured. Screens were checked against a local stand-in API filled with this project's rows. Everything marked TODO below needs the real key.

## Step 0. Before starting (dashboard)

State seen at the start (2026-12-16 12:41 KST, through MCP):

| Item | Plan | Found |
| --- | --- | --- |
| Tables, categories, 33 sample rows | made through the connector | as the plan's "Onttle 설정 기록" says: 4 tables, 5 categories (21 values), teachers 5, classes 10, class_sessions 14 |
| `inquiries` rules | all Secret key only | read **public** → the agent changed it to `none` through MCP (`onttle_set_table_rules`) |
| Variables | 11 | **0** → the agent created the 11 through MCP with the plan's values (`map_url`, `instagram_url` empty) |
| Secret key | issued, in the session's environment | no API key in the project, no `ONTTLE_*` variable in the shell (names checked only). Secret keys cannot be issued through MCP (dashboard only) |
| OpenAPI spec | attached | public spec URL off; read through MCP (`onttle_get_openapi_spec` summary, `onttle_get_api_reference`, `onttle_get_schema`). The full document (67,262 characters) is larger than one MCP result can carry |
| Teacher photos | none or AI | two teachers already had a photo (uploaded 12:41–12:42 KST); three had none |
| Unused endpoints | (optional) off | all on for all four tables |

## Step 1. Environment and actual responses

Not done over REST (no key). What was read through MCP instead:

### Expected (plan §3) vs. actual

| Item | Expected | Actual |
| --- | --- | --- |
| Tables and columns | 4 tables | same names, slugs and types. REFERENCE columns are last in each table (added after creation) |
| `class`, `status` as column names | might be reserved | both exist as columns |
| CATEGORY value | generated TS: `Category` | MCP rows: array `[{ id, name }]` even for one value (as in shop-homepage) |
| REFERENCE value | generated TS: `{ tableId, uuid }` | MCP rows: the linked row's id as a string. **REST shape: TODO.** `refId()` in `src/lib/onttle.ts` accepts both, and an array of either |
| FILE value | `ProjectFile` | MCP rows: `{ id, name, type, size_bytes }` (no URL through MCP). REST shape taken from the generated type |
| SEO fields | object per language; a string with `language` | docs say the same. **Empty value over REST: TODO** (`null` expected). The code treats `null`, `""` and a missing language key alike |
| `created_at` filter for today's count | "check whether `after` works" | The docs list `after` for `created_at`, but shop-homepage found DATE `after` exclusive and the time-of-day boundary is not documented. Not used: the count reads `fields=created_at` newest first and compares dates in Asia/Seoul on the server |
| REFERENCE filter | "check the operators" | The docs' filter table has no REFERENCE row. Not used: the three lists are read whole and joined by id |
| Item by slug | `GET /tables/classes/{slug}` | Documented ("by ID or slug"); the API reference from MCP writes the path as `/{id}` only |

TODO with the key (prompt of plan step 1): one GET each of `classes`, `teachers`, `class-sessions` (size=1), `classes/{slug}?language=en`, `variables`, `categories`; write the structures here.

## Step 2. App skeleton and gateway

`academy-homepage/` was started from shop-homepage's configuration (same versions and lockfile, no shared code): `basePath`, the canonical `Link` header, Tailwind 4 through the turbopack loader, the onttle.com tokens. Registered in `_gateway` (2 rewrites, index item, sitemap `<url>`, llms.txt line) and in the root README.

## Step 3. Onttle module

`src/lib/onttle.ts`: `getVariables`, `getCategories`, `getTeachers`, `getClasses`, `getClass(slug)`, `getSessions`, `joinAcademy` / `getAcademy`, `getPhotoUrl`, `countInquiriesToday`, `createInquiry`.

- Calls per page (each cached 60 s): home, timetable, teachers = 3 lists (+ `/variables` in the layout). Class page = 1 item + 2 lists. Trial page = 1 list + `/categories`. A submit = 1 list (count) + 1 POST, uncached, plus the cached classes and categories.
- `getClass` returns `"missing"` on 404 and `null` on any other failure, so the page can answer 404 or "Couldn't load this section."
- `countInquiriesToday` asks for `created_at` only; `createInquiry` returns `true` / `false`. No function returns an inquiry row.

## Step 4. Screens

Checked on the production build against the stand-in API, 375 px wide: `scrollWidth` 375 on `/`, `/classes`, `/classes/piano-for-kids`, `/timetable`, `/teachers`, `/trial`. An unknown class slug answers 404. `/photo/<teacher id>` answers 302, a class without `seo_image` 404.

Not in the plan, added: the home page lists office hours under Visit us; a class whose status is "Closed" shows no trial button and is left out of the form's class list.

## Step 5. Trial request

Checked against the stand-in API (no row was written to Onttle):

| Case | Result |
| --- | --- |
| Honeypot filled | `/trial/done`, no POST |
| Normal submit (demo mode) | one POST with the keys `name, status, is_publish, interested_class, message`; no `contact`, nothing wrapped in `data` |
| Over `INQUIRY_DAILY_LIMIT` (set to 2) | no POST, "Requests are closed for today…", the typed values stay in the form |
| JavaScript off | the form is in the HTML and posts |

TODO with the key: one real POST; the response structure (no values); the time until the row shows in the dashboard; credits used by the write; then the phone recording of New → Contacted (`04-inquiry-inbox-phone.gif`, Hoon).

## Step 6. SEO, measurement, docs, PR

On the stand-in data: a class with SEO fields has `<title>` = `seo_title` (no template added), description = `seo_description`, `og:image` = `https://example.onttle.com/academy-homepage/photo/<class id>`; a class without them has `<title>` = "title · academy name", description = `summary`, `og:image` = `/og.png`. `Course` JSON-LD carries only values from Onttle.

`pnpm lint`, `pnpm typecheck`, `pnpm build` pass (the build also passes with no variables set: every section falls back to its error text).

TODO with the key: the same three checks with the real variables; the three classes whose SEO tab is empty (`guitar-for-teens`, `violin-intermediate`, `weekend-ensemble`); time from a dashboard edit of `enrollment_status` and `seo_title` to the page, polled every 10 s; screenshots and recordings (`docs/assets/`, plan §2).

## What the agent got wrong

| Where | What happened |
| --- | --- |
| Class page metadata | Set `openGraph` on the class page and lost the layout's default `og:image`: a page's `openGraph` replaces the parent's, it is not merged. Classes without `seo_image` had no share image until the default was named again in the page |
| Trial form | Read `?class=` with `useSearchParams`, which made the whole form client-rendered: with JavaScript off the page showed only "Loading the form…". Now the query is read in an effect and the form is in the HTML |
| Trial form | Put the error message at the top of the form; after a submit the visitor is at the bottom and did not see it. Moved next to the button |
| Local check | Restarted `next start` while the old server still held the port, and read the old build's HTML as if the fix had not worked |

## Plan / docs vs. actual

| Item | Plan or docs | Actual |
| --- | --- | --- |
| `inquiries` read rule | Secret key only | was Public; changed through MCP |
| Dashboard AI design | compare with the expected tables | not used: the project was filled through the connector, so there is no "AI design vs. expected" for this example |
| Sessions | "about 20" | 14 (the sum of `lessons_per_week`) |
| `/trial/done` | rendered per request | static (ISR): it shows nothing the visitor typed, so there is nothing per request to render |
| `ONTTLE_*_TABLE` variables | only if slugs differ | slugs are as planned; they are constants in `src/lib/onttle.ts` |
| Secret key through MCP | — | `onttle_create_api_key` issues publishable keys only; secret keys are dashboard only |

## Time

Started 12:40 KST. TODO: PR time, waiting time.
