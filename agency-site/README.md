# Agency Company Site Built on Onttle (agency-site)

A company site for a small web agency, here a fictional four-person studio, **Northlight Studio**. The studio edits case studies, services, the team and testimonials in the Onttle dashboard, and the site reads them over the REST API. One case study carries several images (a gallery) and several services; the work page filters by service. There is no backend besides Onttle, and the site only reads: it has no form.

Northlight Studio is made up for this example. Its clients, people, numbers and address are fictional, and the images are AI-generated in Onttle.

- Demo: https://example.onttle.com/agency-site
- Build record: [docs/BUILD_LOG.md](docs/BUILD_LOG.md)

## Screens

Every path is under the `basePath` `/agency-site` (local: `http://localhost:3000/agency-site`). The UI and the content are in English.

| Path | What it shows |
| --- | --- |
| `/` | Studio name and tagline, up to 3 featured case studies, the services, 3 testimonials, a contact block (`mailto:` and `tel:` links) |
| `/work` | Every case study as a card, with service tabs in the dashboard's order. `?service=<category value id>` filters; the tabs are plain links |
| `/work/[slug]` | One case study: client, year, industry, service badges, the result, the body (the EDITOR column's HTML), the gallery, testimonials linked to it. Metadata from the row's SEO fields. Unknown or unpublished slug → 404 |
| `/services` | Each service with its starting price, description and the number of case studies, linking to `/work?service=…` |
| `/about` | Intro, founding year, the team, address and contact |
| `/file/[id]` | Not a page: redirects to a fresh signed URL of an image shown on the site. `?w=<px>` asks for a thumbnail at least that wide |

`/`, `/work/[slug]`, `/services` and `/about` are ISR with `export const revalidate = 60`. `/work` reads `searchParams`, so it is rendered per request; its Onttle reads are cached for the same 60 seconds. A section whose call fails shows "Couldn't load this section." and the rest of the page renders.

## Onttle features used

| Feature | Where | Used for |
| --- | --- | --- |
| FILE column with several files | `case_studies.gallery` (`multiple`) | The gallery of a case study, in the dashboard's order. An empty gallery leaves the section out |
| FILE metadata | `cover`, `gallery`, `team_members.photo` → `meta.width`, `meta.height`, `description` | `width` / `height` on every `<img>` (no layout shift) and the alt text |
| Signed file URLs | `presigned_url` (expires in 5 minutes), `thumbnails[]` | Pages link to `/file/<id>`, which redirects to a fresh URL. See below |
| CATEGORY column with several values | `case_studies.services` (`multiple`) | Service badges and the `/work` filter: one case shows under each of its services |
| Categories API | `GET /categories` | The service tabs, in the dashboard's order |
| A category shared by two tables | `services.service` (one value) and `case_studies.services` (several) | "N case studies" on `/services`, counted by the value's id |
| Table SEO fields | `GET /tables/case-studies/{slug}?language=en` → `seo_title`, `seo_description`, `seo_image` | `generateMetadata` of the case page. An empty field falls back to `title`, `summary`, then the cover, then the default image |
| REFERENCE column | `testimonials.case_study` → case_studies | A REFERENCE holds the linked row's id only, so testimonials and cases are read as two lists and matched by id |
| Variables API | `GET /variables` | Studio name, tagline, intro, e-mail, phone, address, founding year, contact block texts, Instagram URL. An empty variable hides its line |
| Row slugs | `case_studies`, `services` | `/work/[slug]` through the item endpoint, `/services#<slug>` |
| EDITOR column | `case_studies.body.html`, `services.description.html` | The case body and the service description |
| `fields`, `sort`, pagination | `fields=…`, `sort=sort_order:asc`, `page`, `size=100` | The case list leaves out `body` and `gallery`; every list is read to the last page |
| Secret key on the server | `sk-proj_…` in `X-Onttle-Key`, in [`src/lib/onttle.ts`](src/lib/onttle.ts) only | Every call. The browser never calls Onttle |

### Images: `/file/[id]`

A FILE column returns each file with a signed URL that expires in 5 minutes. An ISR page can be older than that, and a link preview keeps the `og:image` address for much longer, so no page prints the signed URL. Every `<img>` and `og:image` points to `/file/<file id>` on this site, and [`src/app/file/[id]/route.ts`](src/app/file/[id]/route.ts) answers with a redirect to a fresh URL.

- Onttle has no "get one file" endpoint, so the route finds the file in the rows that show it: `case-studies?fields=cover,gallery` and `team-members?fields=photo`. Only files attached to published rows can be reached.
- That lookup is read without the fetch cache and kept in memory for 60 seconds. The fetch cache is not used because it can return an old response while it refreshes, and the URLs in an old response have expired.
- `?w=800` picks the smallest thumbnail at least 800 px wide. The example project has no thumbnail presets, so the original file is served; add presets in the dashboard (project settings → files) and the same code starts using them.
- Images are plain `<img>` elements, not `next/image`: an optimizer would cache the expired address.

### Drafts

The public API returns published rows only. A case study saved as a draft is not on the site until it is published, and this example has no preview of drafts. A preview route (Next.js Draft Mode) will be added when the REST API can read drafts.

## Preparing the Onttle project

One language (`en`). Two categories, four tables, ten variables.

| Category | Values |
| --- | --- |
| Service | Web design, Web development, Branding, Content strategy, Maintenance |
| Industry | Hospitality, Education, Healthcare, Retail, Technology, Nonprofit |

| Table (slug) | Columns |
| --- | --- |
| `services` (`services`), row slug | `title`, `summary`, `description` EDITOR, `service` CATEGORY (Service), `starting_price`, `sort_order` NUMBER |
| `case_studies` (`case-studies`), row slug, SEO | `title`, `client_name`, `summary`, `body` EDITOR, `cover` FILE, `gallery` FILE (multiple), `services` CATEGORY (Service, multiple), `industry` CATEGORY (Industry), `year` NUMBER, `result_metric`, `live_url` URL, `featured` BOOLEAN, `sort_order` NUMBER |
| `team_members` (`team-members`) | `name`, `role_title`, `bio`, `photo` FILE, `sort_order` NUMBER |
| `testimonials` (`testimonials`) | `quote`, `author_name`, `author_title`, `sort_order` NUMBER, `case_study` REFERENCE → case_studies |

Variables: `studio_name`, `tagline`, `intro`, `contact_email`, `phone`, `address`, `founded_year`, `cta_title`, `cta_note`, `instagram_url`.

Read rules can stay public and write rules `none`: the site only reads, with a secret key. Issue a secret key in the dashboard (API keys).

## Making it another company

Change the variables and the rows; no code changes are needed for another studio, agency or freelancer. To rename a category value, rename it in the dashboard: the code reads ids and names, not fixed labels. The category names `Service` and `Industry` are the only names the code looks up.

## Running it

```bash
pnpm install
cp .env.example .env.local   # fill in the values
pnpm dev                     # http://localhost:3000/agency-site
```

| Variable | Value |
| --- | --- |
| `ONTTLE_API_URL` | `https://api.onttle.com/v1` (with or without `/v1`) |
| `ONTTLE_PROJECT_ID` | Project ID |
| `ONTTLE_API_KEY` | Secret key (`sk-proj_…`). Server only, never `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | Public address with the basePath, for absolute URLs in metadata. Not a secret |

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Deployment

Vercel project `onttle-examples-agency-site`, Root Directory `agency-site`, served at `https://example.onttle.com/agency-site`. Set the variables above in Vercel (the secret key as Sensitive).
