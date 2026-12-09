# BUILD_LOG — shop-homepage

A record for writing the post. Numbers and scenes are only what actually happened. `TODO` marks what is not filled in yet.

## Summary

| Item | Detail |
| --- | --- |
| Started | 2026-12-09 21:00 (KST) |
| Finished | TODO |
| Built with | Claude Code (cloud session in a Claude project thread) + the Onttle MCP server (account connection, read-only calls) |
| Onttle project | Onttle Examples workspace · `007-shop-homepage` (one language, en) |
| Next.js | 16.4.6, **without** Cache Components (see "Differences from the other examples") |
| Instructions | `shop-homepage-claude-code-guide.md` (steps 0–6) + the plan artifact. Hoon: "예제 저장소에 다음 지침서를 활용한 예시 사이트를 생성합니다." (build the example site in the examples repo with this guide) |

## Step 0. Before starting (dashboard)

State seen at the start (2026-12-09 21:00 KST, through MCP, read-only):

| Item | Guide | Found |
| --- | --- | --- |
| Secret key | issued in API Keys | **No API key in the project yet**; no `ONTTLE_*` variable in the shell (names checked only) |
| Variables | 10 entered | **0 variables** |
| OpenAPI spec | downloaded and attached | public spec URL off (`enabled_openapi_url: false`); read through MCP instead (`onttle_get_openapi_spec`, `onttle_get_api_reference`) |
| Unused endpoints | (optional) off | create / update / delete / embeddings / bm25 all **on** for all three tables; rules create/update/delete `none` |

The agent asked Hoon for the key and the variables and went on with the code against a local mock API built from the MCP data.

## Step 1. Environment and actual responses

Prompt: guide step 1, run by the agent itself. Because there was no key, the step-1 GETs were replaced by MCP reads (`onttle_get_schema`, `onttle_search_contents`, `onttle_list_categories`, `onttle_list_variables`). TODO: repeat the five GETs over REST with the key and note any difference.

### Expected (guide §1) vs. actual

| Item | Guide | Actual |
| --- | --- | --- |
| Table paths | `/tables/menu-items`, `/tables/notices`, `/tables/business-hours` | Same (slugs `menu-items`, `notices`, `business-hours`) |
| Columns | as listed | Same names, types and options. `notices` has slug support on |
| Category "Menu category" | Bread, Cakes, Baked goods, Drinks | Same, same order |
| `menu_category` | array `[{ id, name }]` | **Array** in the rows (`[{ id, name }]`). The generated TypeScript type says `menu_category: Category` (single object): the spec's type and the data differ |
| EDITOR `body` | — | TypeScript/spec: `{ json, html, markdown, plain }`. The app uses `html` |
| Menu rows | 12, signature 4, sold out 1 (Croissant), **photos 0** | 12, signature 4 (Salt Butter Roll, Whole Wheat Loaf, Mugwort Red Bean Butter, Strawberry Cream Cake), sold out 1 (Croissant), **12 photos** (every row has an AI-generated webp linked) |
| Notices | 4; Dec hours (pinned) and Christmas pre-orders visible on 12-09 | Same 4 rows, same dates and slugs |
| Business hours | Mon closed; Tue–Fri 08–20; Sat–Sun 09–18 | Same. Monday has `note` "Closed every Monday" |
| Variables | 10 | 0 (see step 0) |
| Auth header | `Authorization: Bearer <key>` | The API reference: `X-Onttle-Key: <key>` (Bearer still accepted). The app uses `X-Onttle-Key`, like the other examples |
| List response | — | `{ list, pagination: { page, size, total, totalPages } }`, `size` 1–100 |

### Filter operators checked through MCP (same operators as the REST `filter`)

- DATE `before` / `after` are **strict**: `starts_on before 2026-12-05` did not return the notice that starts on 12-05.
- `op=OR` with `[ends_on null, ends_on after <yesterday>]` returned the 3 notices that have not ended (Dec hours, Christmas, Lunar New Year). The app uses this in the API, then checks `starts_on <= today` on the server, because one list call takes one operator for all conditions.

## Step 2. App skeleton and gateway

- Copied the config of `photo-portfolio` (Next 16.4.6, Tailwind 4, ESLint, pnpm 10) without sharing code.
- `_gateway/vercel.json`: two rewrites. `_gateway/public/index.html`: one item with the sentence from the guide.
- `.env.example`: names only.

### Differences from the other examples

- **No Cache Components.** The guide asks for `export const revalidate = 60` on every page. In Next.js 16 that route segment config is removed when `cacheComponents` is on, so this app uses the previous caching model: page `revalidate = 60` and `fetch(..., { next: { revalidate: 60 } })`.

## Step 3. Onttle module

`src/lib/onttle.ts`: `getVariables`, `getCategories`, `getMenuItems`, `getSignatureMenu` (BOOLEAN `is` filter, plus a server-side check), `getActiveNotices`, `getNotice` (list filter `slug equals`), `getBusinessHours`. Every function returns null on failure and logs method, path and status only.

Counts against the mock (from MCP data): menu 12, signature 4, active notices 2, hours 7. TODO: the same against the real API.

## Step 4. Screens

Checked at 375 px against the mock: no horizontal scroll on any page (`scrollWidth` 375), `/notices/november-holiday` → 404, Monday "Closed", Croissant "Sold out", title uses `shop_name`.

Known limit: menu photos use signed URLs that expire (photo-portfolio measured 300 s). A page cached up to 60 s is fine, but the first visit after a long idle can be served the stale page once; a failed image then falls back to the category block (`onError`).

## Step 5. Owner edits → site

TODO (needs Hoon in the dashboard).

## Step 6. Docs, checks, PR

TODO
