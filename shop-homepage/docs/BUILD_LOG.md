# BUILD_LOG — shop-homepage

A record for writing the post. Numbers and scenes are only what actually happened. `TODO` marks what is not filled in yet.

## Summary

| Item | Detail |
| --- | --- |
| Started | 2026-12-09 21:00 (KST) |
| Finished | 2026-12-09 (PR). Left: Vercel project and deploy, the measurement on the public URL, the phone recording |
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

Prompt: guide step 1, run by the agent itself. There was no key at first, so the agent read the schema and rows through MCP (`onttle_get_schema`, `onttle_search_contents`, `onttle_list_categories`). At 21:12 KST Hoon put the key in a file on Hoon's Mac; the agent copied it to `shop-homepage/.env.local` (git-ignored) through the connected folder, printing names only.

The cloud shell could not reach `api.onttle.com` (proxy 403): the environment's network allowlist did not have it. Hoon approved adding that one host. Node's built-in `fetch` also needs `NODE_USE_ENV_PROXY=1` to go through the proxy there.

Then the five GETs over REST (structure only, no values printed):

| Call | Result |
| --- | --- |
| `GET /tables/menu-items?size=1` | `{ list: [{ id, created_at, updated_at, published_at, data, owner_member_id }], pagination: { page, size, total, totalPages } }` |
| `GET /tables/notices?size=1` | Same, plus `slug` |
| `GET /tables/business-hours?size=1` | Same as menu-items |
| `GET /variables` | Array of `{ key, value, description }`, 10 keys. **Empty variables come back as `null`**, not `""` (`map_url`, `instagram_url`) |
| `GET /categories` | `[{ id, name, description, categories_values: [{ id, name }] }]` |

Also seen: `photo` is a single object (not an array) with `thumbnails` of widths 80 and 500 and a `presigned_url` that expires in 300 s (`X-Amz-Expires=300`); `body` has `html`, `json`, `plain`, `markdown`; the BOOLEAN filter accepts both `true` and `"true"`.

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

Counts against the real API (production build, 2026-12-09 21:2x KST): menu 12 (Bread 6, Cakes 2, Baked goods 2, Drinks 2), signature 4, active notices 2 (December opening hours pinned, Christmas cake pre-orders), hours 7. The November and Lunar New Year notices are hidden. Before the key arrived, the same checks ran against a local mock API built from the MCP rows.

The guide asked for a temporary test page; the agent checked the built pages with a headless browser instead, so there was no temporary code to remove.

## Step 4. Screens

Checked at 375 px against the real API (and earlier the mock): no horizontal scroll on any page (`scrollWidth` 375), `/notices/november-holiday` → 404, Monday "Closed", Croissant "Sold out", title uses `shop_name`.

Menu photos: the first version put Onttle's signed URL (300 s) straight into the HTML. After step 5 the menu page, served stale from ~15 minutes earlier, showed category blocks instead of photos (every URL had expired) and an old "Sold out". Changed to `/menu-photo/[id]`, a route handler that reads the row through the item endpoint and redirects to a fresh thumbnail URL; the HTML no longer holds a URL that can expire. Checked: 302 for a real id, 404 for a bad one, all 12 photos load.

## Step 5. Owner edits → site

`pnpm build && pnpm start` in the cloud shell, the home page fetched every **10 seconds** (finer than the guide's 60, to measure; each request is what a visitor would trigger). Hoon edited in the dashboard; the save time is the row's `updated_at` / the variable's `updated_at` read through MCP. The agent made no write call.

| Edit | Saved (KST) | Seen on the page (KST) | Time |
| --- | --- | --- | --- |
| `holiday_notice` → "Closed Dec 25 for Christmas" | 21:32:52 | 21:33:37 | ~45 s |
| Salt Butter Roll sold out → off | 21:33:07 | 21:33:37 | ~30 s |
| `holiday_notice` → back to "Closed Feb 16–18 for Lunar New Year" | 21:38:19 | 21:39:28 | ~69 s |

The first two are within the 60-second `revalidate`; the third took a little longer. Two caches of 60 s each are stacked: the page (ISR) and each `fetch` (data cache, `next: { revalidate: 60 }`). A page rebuilt just after the save can still use a `/variables` response cached just before it, and the change shows only on the next rebuild. So "about a minute" holds in practice, with a worst case near two minutes. Next.js also serves the stale page once and rebuilds in the background, so a visitor after a quiet spell sees the old page on the first request.

A first try (Salt Butter Roll sold out → on, saved 21:20:38) is not counted: the agent's polling script read the wrong "Salt Butter Roll" in the HTML (an `<img alt>` comes first) and never saw the change, and the server logged three `getVariables failed: fetch failed` during revalidation. The script was fixed to look at the card's `<h3>`; after a rebuild the variable calls did not fail again, and `safely()` now also logs the network cause.

Screenshots: `docs/assets/03-holiday-banner.png` (the changed banner), `05-mobile-home.png`, `06-mobile-menu.png`, `07-notice-detail.png` (375 px, 2x). The phone recording of the dashboard (`02-sold-out-toggle.gif`) is Hoon's: TODO.

## Step 6. Docs, checks, PR

`pnpm lint`, `pnpm typecheck`, `pnpm build` pass with the real variables. Before each commit the staged diff was searched for the project ID, `sk-proj_` and `pk-proj_` followed by key characters: no match. `.env.local` stays ignored.

## What the agent got wrong

| Where | What happened |
| --- | --- |
| Step 5 measurement | The polling script searched for the first "Salt Butter Roll" in the HTML, which is the photo's `alt`, so the first measurement saw nothing. Fixed and measured again |
| Menu page copy | Wrote "Prices include VAT", a fact nobody gave it. Replaced with "Prices in Korean won." |
| Menu photos | Put signed URLs (5 min) into ISR pages; a stale page showed no photos. Fixed with the `/menu-photo/[id]` redirect |
| Guide vs. the project | Took the guide's "photos 0" at its word for the design (category blocks); the real rows had 12 photos. Kept the blocks as the fallback |

## Guide / docs vs. actual

| Item | Guide or docs | Actual |
| --- | --- | --- |
| Photos | 0 | 12 (AI images, linked in the dashboard) |
| `menu_category` type | generated TS: `Category` | array `[Category]` |
| Empty variable | — | `null` |
| `revalidate = 60` | every page | needs Cache Components off in Next.js 16 (the other examples have it on) |
| Auth header | `Authorization: Bearer` | `X-Onttle-Key` (Bearer still accepted) |
| DATE `before` / `after` | — | exclusive |

## Time

Started 21:00 KST, PR opened about 21:55 KST. Waiting on the person: the key and the network allowlist (~15 min), the dashboard edits.
