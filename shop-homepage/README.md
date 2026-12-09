# Bakery Homepage Built on Onttle (shop-homepage)

A mobile-first homepage for a small shop, here a fictional bakery, **Dalmuri Bakery**. The owner edits the menu, sold-out items, opening hours, notices and the shop's details in the Onttle dashboard (from a phone, too), and the site picks the change up within about a minute: no redeploy, no webhook.

Dalmuri Bakery is made up for this example. Its name, phone number and address are fictional.

- Demo: https://example.onttle.com/shop-homepage
- Build record: [docs/BUILD_LOG.md](docs/BUILD_LOG.md)

## Screens

Every path is under the `basePath` `/shop-homepage` (local: `http://localhost:3000/shop-homepage`). The UI and the content are in English.

| Path | What it shows |
| --- | --- |
| `/` | Holiday banner (`holiday_notice`), hero with the shop name, tagline and a big Call button, up to 3 notices on display (pinned first), 4 signature items (with "Sold out"), opening hours with today highlighted, Visit us (address, directions, parking, map button) |
| `/menu` | Category tabs in the dashboard's order, menu cards with photo, description, price (`₩3,200`) and "Sold out" |
| `/notices` | Notices whose display dates include today, pinned first |
| `/notices/[slug]` | One notice (the EDITOR column's HTML). Unknown or outside its dates → 404 |

Every page is ISR with `export const revalidate = 60`. A section whose call fails shows "Couldn't load this section." and the rest of the page renders.

## Onttle features used

| Feature | Where | Used for |
| --- | --- | --- |
| Variables API | `GET /variables` | Shop name, tagline, phone, address, directions, parking, map URL, Instagram URL, holiday banner, hours note. An empty variable hides its line (and its button) |
| Categories API + CATEGORY column | `GET /categories`, `menu_items.menu_category` | Menu tabs in the order set in the dashboard. The column arrives as an array `[{ id, name }]` even for one value |
| BOOLEAN filter | `filter=[{"i":"is_signature","w":"is","v":true}]` | Signature items on the home page |
| DATE filter + `op=OR` | `filter=[{"i":"ends_on","w":"null"},{"i":"ends_on","w":"after","v":"<yesterday>"}]&op=OR` | Ended notices are dropped by the API; `starts_on <= today` is checked on the server |
| EDITOR column | `notices.body.html` | The notice page |
| FILE column + item endpoint | `menu_items.photo`, `GET /tables/menu-items/{id}` | Menu photos: the page links to `/menu-photo/<id>`, which redirects to a fresh 500 px thumbnail URL. No photo → a category block |
| Row slugs | `notices` | `/notices/[slug]` (list filter `slug equals`) |
| Pagination | `page`, `size=100`, `pagination.totalPages` | The menu is read to the last page |
| Secret key on the server | `sk-proj_…` in `X-Onttle-Key`, in [`src/lib/onttle.ts`](src/lib/onttle.ts) only | Every call. The browser never calls Onttle |

### Why ISR and not a webhook

Edits in the dashboard send no webhook, so the pages and every fetch revalidate every 60 seconds. Measured on 2026-12-09: a sold-out toggle and two variable changes were on the page 30–69 seconds after saving. The page and each fetch both cache for 60 s, so the worst case is close to two minutes (see the BUILD_LOG). There is no "Open now" text: a cached page could be up to a minute old.

### Photos: signed URLs expire, ISR pages don't

Onttle's `presigned_url` lives 5 minutes; an ISR page can be older when it is served stale after a quiet spell. So the HTML never holds a signed URL. `<img src>` is this app's route [`/menu-photo/[id]`](src/app/menu-photo/[id]/route.ts), which reads the row (cached 60 s) and answers `302` to a fresh thumbnail URL. Plain `<img>`, not `next/image`, so no image cache keeps a dead URL.

### "Today" is Seoul time

Notices and today's opening hours use the date in `Asia/Seoul` ([`src/lib/today.ts`](src/lib/today.ts)), not the server's clock (UTC on Vercel), which would be a day behind from midnight to 9 am.

## Preparing the Onttle project

1. Create a project with one language (`en`).
2. Category **Menu category**: Bread, Cakes, Baked goods, Drinks (this order is the tab order).
3. Tables (read rule public; create / update / delete none):
   | Table (slug) | Columns |
   | --- | --- |
   | `menu_items` (`menu-items`) | `name` TEXT required, `description` TEXT, `price` NUMBER (won), `photo` FILE, `menu_category` CATEGORY required, `is_signature` BOOLEAN, `is_sold_out` BOOLEAN, `sort_order` NUMBER |
   | `notices` (`notices`, slug on) | `title` TEXT required, `body` EDITOR, `is_pinned` BOOLEAN, `starts_on` DATE, `ends_on` DATE |
   | `business_hours` (`business-hours`) | `day_of_week` NUMBER 0–6 (0 = Sunday), `day_label` TEXT, `open_time` TEXT ("08:00"), `close_time` TEXT, `is_closed` BOOLEAN, `note` TEXT |
4. Variables: `shop_name`, `shop_tagline`, `phone`, `address`, `directions`, `parking`, `map_url`, `instagram_url`, `holiday_notice`, `hours_note`. Leave one empty to hide it.
5. API → issue a **secret key** (dashboard only). Optional: turn off the create, update, delete, embeddings and bm25 endpoints; the app only reads.

## Making it another shop

Change the content, not the code: the variables (name, phone, address, banner…), the category values (they become the tabs) and the rows of the three tables. A café, a flower shop or a hair salon works the same way. The only bakery-specific code is the emoji per category in [`src/components/category-icon.tsx`](src/components/category-icon.tsx), with a fallback for any other name.

## Running it

```bash
pnpm install
cp .env.example .env.local   # fill in the values
pnpm dev                     # http://localhost:3000/shop-homepage
```

| Variable | Value |
| --- | --- |
| `ONTTLE_API_URL` | `https://api.onttle.com` (with or without `/v1`) |
| `ONTTLE_PROJECT_ID` | Project ID |
| `ONTTLE_API_KEY` | Secret key (`sk-proj_…`). Server only, never `NEXT_PUBLIC_` |

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Deployment

Vercel project `onttle-examples-shop-homepage`, Root Directory `shop-homepage`, served at `https://example.onttle.com/shop-homepage`. Set the variables above in Vercel (the secret key as Sensitive).
