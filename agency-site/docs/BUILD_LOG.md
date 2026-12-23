# BUILD_LOG — agency-site

A record for writing the post. Numbers and scenes are only what actually happened. `TODO` marks what is not filled in yet.

## Summary

| Item | Detail |
| --- | --- |
| Started | 2026-12-23 16:09 (KST) |
| Finished | 2026-12-23 (PR). Left: the gateway screenshot with the real images, the recordings |
| Built with | Claude Code (cloud session in a Claude project thread) + the Onttle MCP server (account connection) + the Vercel MCP server |
| Onttle project | Onttle Examples workspace · `009-agency-site` (one language, en) |
| Next.js | 16.4.6, without Cache Components (same as academy-homepage: `export const revalidate = 60` needs it off) |
| Instructions | The plan doc "[Onttle 예제 기획서] Onttle로 만드는 에이전시 회사 소개 사이트" with its last section "범위 변경: 초안 미리보기 제외". Hoon: "코딩시작하고 앱 배포까지 합니다." (start coding and deploy the app) |

The cloud session has no secret key: the key is only in the Vercel project. The app was built and checked locally against a stand-in API with the same shapes, then checked on the Vercel deployment, which calls the real API (Step 5).

## Step 0. Before starting (dashboard)

Done earlier the same day through MCP, by the planning agent (the plan doc's "Onttle 설정 기록"):

| Item | State |
| --- | --- |
| Categories | Service (5 values), Industry (6 values) |
| Tables | `services` 5 rows, `case_studies` 9 rows, `team_members` 4 rows, `testimonials` 5 rows, all published |
| Variables | 10 (`instagram_url` empty) |
| Images | 22 AI-generated WebP files made in Onttle: 9 covers and 9 gallery images (1536×1024), 4 portraits (1024×1024). About 2,088 credits by the previews' estimates |
| Thumbnail presets | none in the project |
| Secret key | issued by Hoon in the dashboard, set on the Vercel project |
| Vercel project | `onttle-examples-agency-site`, Root Directory `agency-site`, variables set |

## Step 1. The scope changed before the first line of code

The plan's headline feature was a preview of draft case studies: Next.js Draft Mode plus a list read with `status=DRAFT`.

- The project's API reference and OpenAPI summary list `page`, `size`, `fields`, `sort`, `filter`, `op`, `search`, `language` for a list. There is no `status`.
- Hoon confirmed: the REST API cannot read drafts now.

So the preview was dropped: no `/api/preview`, no Draft Mode, no banner. The draft row made for the demo (`harbor-books`) was published, and the README says a preview will be added when REST can read drafts. The example's subject became the rest of the plan: several images per case, several services per case, SEO fields, REFERENCE.

## Step 2. App skeleton

Copied the configuration of `academy-homepage` (package versions, Tailwind 4 through the Turbopack loader, the onttle.com tokens, the canonical `Link` header, `SourceLink`, `SectionError`) and changed the `basePath` to `/agency-site`. The layout is wider (`max-w-5xl`): this is a company site with image grids, not a phone-first shop page.

## Step 3. Onttle module

`src/lib/onttle.ts`, `server-only`, GET only. From the API reference read through MCP (`onttle_get_api_reference` for `case-studies`):

| Item | Reference | Handling |
| --- | --- | --- |
| CATEGORY | generated TS says `Category` for a single value, `Array<Category>` for multiple | MCP rows show an array for both; `categories()` accepts one value or an array |
| REFERENCE | generated TS `{ tableId, uuid }` | `refId()` accepts that, a bare id string, or an array of either. On the deployment the testimonial of `maru-bakery` shows on its case page, so the id is read correctly from the real response |
| FILE | `ProjectFile` with `presigned_url`, `thumbnails[]`, `meta.width/height`, `description`, `description_generated` | `toImage()` keeps id, size and alt only; the URL is never passed to a page |
| SEO fields | object per language; a string with `language` | `?language=en`; `null`, `""` and a missing key all count as empty |
| One file by id | no such endpoint (Files API: upload only) | see Step 4 |

## Step 4. Images

The plan said "`/file/[id]` redirects to a fresh signed URL". Two things were not in the plan:

1. **There is no endpoint that returns one file.** The route finds the file in the rows that show it (`case-studies?fields=cover,gallery`, `team-members?fields=photo`). A side effect worth keeping: only files attached to published rows can be reached through the route.
2. **The fetch cache is the wrong cache for signed URLs.** `next: { revalidate: 60 }` may return a stale response while it refreshes in the background. For texts that is fine; for a URL that lives 300 seconds it means a broken image after a quiet hour. The file lookup is read with `cache: "no-store"` and kept in a module-level map for 60 seconds by its own clock.

The project has no thumbnail presets, so `?w=800` falls back to the original (covers are 1.2–1.9 MB WebP). The code picks a preset as soon as one exists. `TODO`: add presets in the dashboard and measure the `/work` page weight before and after.

Images are plain `<img>` with `width` / `height` from `meta`, `loading="lazy"` below the first row.

## Step 5. Screens and checks

- `/work` filter: the plan asked for `?service=<value id>`. A client component with `useSearchParams` would render the list on the client; instead the page reads `searchParams` on the server and the tabs are links. The page is rendered per request (`ƒ` in the build output), the reads behind it are cached 60 s.
- `pnpm lint`, `pnpm typecheck`, `pnpm build`: pass.
- Local, against the stand-in API: all pages 200, unknown slug 404, unknown `service` id shows every case, `/file/<id>` 302 and `/file/<unknown uuid>` 404, a case without SEO fields falls back to `title · studio name`, a case without `live_url` or gallery leaves those blocks out, a team member without a photo shows initials.
- On the Vercel deployment (real API, 2026-12-23 16:16 KST): `/work/maru-bakery` returns the SEO title from the row's SEO tab, the body HTML, 3 gallery images, the linked testimonial and the variables; `og:image` is `https://example.onttle.com/agency-site/file/<cover id>`; `/file/<cover id>?w=1600` answers 302 to a signed URL with `X-Amz-Expires=300`.
- `TODO`: look at every page in a browser on the public URL (the session's network cannot open `*.vercel.app` or `example.onttle.com`; the checks above went through the Vercel MCP server's fetch, which returns HTML and headers, not pixels).

## Step 6. Gateway, docs, PR

Registered in `_gateway` (two rewrites, index item, sitemap, llms.txt) and the root README.

`_gateway/public/screenshots/agency-site.webp` was captured from the local build against the stand-in API: the texts are the real ones, **the three cover images are gradient placeholders**. `TODO`: replace it with a capture of the public page.

## What the agent got wrong

| Where | What | How it was caught |
| --- | --- | --- |
| Plan | Built the example around `status=DRAFT`, which the REST API does not have. One doc page and the dashboard's wording suggested it; the API reference did not | Reading the project's API reference before coding; confirmed by Hoon |
| Plan | "`/file/[id]` redirects to a fresh URL" assumed a way to read one file | No such operation in the OpenAPI summary (35 operations) |
| First draft of the file route | Reused the cached list read for signed URLs | Reasoning about stale-while-revalidate before writing it; not observed as a bug |
| Home page | The services grid drew an empty gray cell for the sixth slot (5 services, 3 columns) | The first screenshot |
| First push | The first deployment of a new Vercel project is a production deployment, even from a branch. The branch build went live at the project's `*.vercel.app` address before the PR was opened | Deployment list (`target: production`) |

## Plan / docs vs. actual

| Item | Plan / docs | Actual |
| --- | --- | --- |
| Draft preview | `/api/preview`, Draft Mode, banner | not built (REST cannot read drafts) |
| Thumbnails | "`?size=` thumbnail preset" | parameter is `?w=<px>`; no presets in the project, the original is served |
| Contact | `mailto:` from `contact_email` | same, plus a `tel:` link from `phone` |
| JSON-LD | not in the plan | none |
| Assets | `01-home.png`, `02-work-filter.gif`, `03-case-gallery.png` | `TODO` (needs a browser on the public URL) |

## Time

| Step | Time |
| --- | --- |
| Reading the repo and the reference | 16:09–16:12 |
| Module, components, pages, first green lint / typecheck / build | 16:12–16:14 |
| Stand-in API, local checks, screenshots | 16:14–16:15 |
| First push and the check on the deployment | 16:15–16:17 |
| Gateway and docs | 16:17– |
