# Music Academy Homepage Template Built on Onttle (academy-homepage)

A mobile-first homepage for a small academy, here a fictional neighborhood music school, **Haneul Music Academy**. The owner edits classes, enrollment status, the weekly timetable and teachers in the Onttle dashboard (from a phone, too), and visitors send trial lesson requests that land in an Onttle table the owner works through like an inbox (New → Contacted → …). There is no backend besides Onttle.

Haneul Music Academy is made up for this example. Its teachers, phone number and address are fictional.

- Demo: https://example.onttle.com/academy-homepage
- Build record: [docs/BUILD_LOG.md](docs/BUILD_LOG.md)

## Screens

Every path is under the `basePath` `/academy-homepage` (local: `http://localhost:3000/academy-homepage`). The UI and the content are in English.

| Path | What it shows |
| --- | --- |
| `/` | Banner (`notice_banner`), academy name and tagline, "Book a trial lesson" and Call buttons, up to 4 classes that are enrolling, today's sessions, the teachers, Visit us |
| `/classes` | Instrument tabs in the dashboard's order, class cards with level, age group, monthly fee and the enrollment status badge |
| `/classes/[slug]` | One class: facts, description (the EDITOR column's HTML), class times, teacher, trial button. Metadata from the row's SEO fields, and `Course` JSON-LD. Unknown slug → 404 |
| `/timetable` | The weekly timetable: day tabs on a phone, a table on wide screens |
| `/teachers` | Teachers with the classes each one teaches |
| `/trial` | Trial lesson request form. `?class=<slug>` preselects a class |
| `/trial/done` | Confirmation. Nothing the visitor typed is shown |
| `/photo/[id]` | Not a page: redirects to a fresh signed URL of a teacher photo or a class's SEO image |

Every page is ISR with `export const revalidate = 60`. A section whose call fails shows "Couldn't load this section." and the rest of the page renders.

## Onttle features used

| Feature | Where | Used for |
| --- | --- | --- |
| Table SEO fields | `GET /tables/classes/{slug}?language=en` → `seo_title`, `seo_description`, `seo_image` | `generateMetadata` of the class page. The owner writes them in the row's SEO tab; an empty field falls back to `title`, `summary` and the default image |
| REFERENCE columns | `classes.teacher` → teachers, `class_sessions.class` → classes, `inquiries.interested_class` → classes | A REFERENCE holds the linked row's id only, so the three lists are read and joined by id on the server (`joinAcademy`) |
| Secret-key-only table | `inquiries`, every rule `none` | Trial requests. Only the server reads (a count) and writes (one row) it |
| Create with ids | `POST /tables/inquiries` | Column values at the top level of the body; CATEGORY and REFERENCE as ids; `is_publish: true` |
| `fields` | `GET /tables/inquiries?fields=created_at&sort=created_at:desc` | Counting today's requests without reading a name, contact or message |
| Variables API | `GET /variables` | Academy name, tagline, phone, address, directions, parking, office hours, banner, trial note, map and Instagram URLs. An empty variable hides its line |
| Categories API + CATEGORY columns | `GET /categories` | Instrument tabs and the form's age groups, in the dashboard's order; the status badge; the id of "New" for a new request |
| Row slugs | `classes`, `teachers` | `/classes/[slug]` through the item endpoint, `/teachers#<slug>` |
| EDITOR column | `classes.description.html` | The class page |
| FILE column + item endpoint | `teachers.photo`, `seo_image` | `/photo/<id>` redirects to a fresh URL. No photo → the teacher's initials |
| Pagination | `page`, `size=100`, `pagination.totalPages` | Every list is read to the last page |
| Secret key on the server | `sk-proj_…` in `X-Onttle-Key`, in [`src/lib/onttle.ts`](src/lib/onttle.ts) only | Every call. The browser never calls Onttle |

### The trial form: an inbox without a backend

[`src/app/trial/actions.ts`](src/app/trial/actions.ts) is a Server Action that runs six steps:

1. A filled honeypot field gets the same confirmation and no row.
2. Name (1–40), contact (not asked in demo mode), preferred time (≤ 100), message (≤ 500) are validated; the limits match the columns' `maxText`.
3. The class and the age group must be ids that exist right now.
4. Today's requests are counted; at `INQUIRY_DAILY_LIMIT` (default 30) nothing is saved and the visitor is told requests are closed for today.
5. `POST /tables/inquiries` with `status` = the id of "New".
6. Redirect to `/trial/done`. The created row is not read, shown or logged.

The owner then opens the `inquiries` table in the dashboard and changes `status`. Onttle has no conditional write, so the daily cap can be passed by a few rows when requests arrive at the same moment: it is a cost guard, not an exact limit. There is no per-IP limit or CAPTCHA; put a firewall rule in front if you need one.

**Before you deploy:** set every rule of `inquiries` to **Secret key only**, read included. A new table's read rule is Public, and a publishable key could then read the requests.

### Demo mode

With `DEMO_MODE=true` (the public demo) the form has no contact field and no contact is saved, so the demo collects no phone number or e-mail. Set it to anything else for a real site: contact becomes required.

### Photos and share images: signed URLs expire

Onttle's `presigned_url` lives 5 minutes; an ISR page, or the `og:image` address a messenger saved, can be much older. So the HTML never holds a signed URL: `<img src>` and `og:image` are this app's [`/photo/[id]`](src/app/photo/[id]/route.ts), which answers `302` to a fresh URL.

### Why ISR and not a webhook

Edits in the dashboard send no webhook, so the pages and every read revalidate every 60 seconds: a changed enrollment status is on the site in about a minute, without a redeploy. The page and each fetch both cache for 60 s, so the worst case is close to two minutes.

## Preparing the Onttle project

1. Create a project with one language (`en`).
2. Categories (the order is the display order):
   | Category | Values |
   | --- | --- |
   | Instrument | Piano, Guitar, Violin, Drums, Voice |
   | Level | Beginner, Intermediate, Advanced |
   | Age group | Kids (6-9), Juniors (10-13), Teens (14-18), Adults |
   | Enrollment status | Open, Few seats left, Waitlist, Closed |
   | Inquiry status | New, Contacted, Trial booked, Enrolled, Closed |
3. Tables:
   | Table (slug) | Columns | Options |
   | --- | --- | --- |
   | `teachers` (`teachers`) | `name` TEXT required, `role_title` TEXT, `bio` TEXT, `photo` FILE, `instrument` CATEGORY, `sort_order` NUMBER | row slug |
   | `classes` (`classes`) | `title` TEXT required, `summary` TEXT, `description` EDITOR, `instrument` CATEGORY required, `level` CATEGORY, `age_group` CATEGORY, `monthly_fee` NUMBER (won), `lessons_per_week` NUMBER, `capacity` NUMBER, `enrollment_status` CATEGORY required, `sort_order` NUMBER, `teacher` REFERENCE → teachers | row slug, SEO support |
   | `class_sessions` (`class-sessions`) | `day_of_week` NUMBER 0–6 (0 = Sunday), `start_time` TEXT ("16:00"), `end_time` TEXT, `room` TEXT, `class` REFERENCE → classes required | |
   | `inquiries` (`inquiries`) | `name` TEXT required (max 40), `contact` TEXT (max 100), `age_group` CATEGORY, `preferred_time` TEXT (max 100), `message` TEXT (max 500), `status` CATEGORY, `interested_class` REFERENCE → classes | **every rule Secret key only** |
4. Variables: `academy_name`, `tagline`, `phone`, `address`, `directions`, `parking`, `office_hours`, `notice_banner`, `trial_lesson_note`, `map_url`, `instagram_url`. Leave one empty to hide it.
5. API → issue a **secret key** (dashboard only). Do not issue a publishable key: the app does not use one.

## Making it another academy

Change the content, not the code: the variables, the category values (Instrument becomes the tabs; rename it to "Subject" in the dashboard and in `getCategories` for a tutoring school or a studio) and the rows. The code depends on these names: the category names above, the four enrollment status names (badge colors in [`src/components/status-badge.tsx`](src/components/status-badge.tsx); another name gets the neutral style) and "New" in Inquiry status.

## Running it

```bash
pnpm install
cp .env.example .env.local   # fill in the values
pnpm dev                     # http://localhost:3000/academy-homepage
```

| Variable | Value |
| --- | --- |
| `ONTTLE_API_URL` | `https://api.onttle.com/v1` (with or without `/v1`) |
| `ONTTLE_PROJECT_ID` | Project ID |
| `ONTTLE_API_KEY` | Secret key (`sk-proj_…`). Server only, never `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | Public address with the basePath, for absolute URLs in metadata. Not a secret |
| `DEMO_MODE` | `true`: no contact field, no contact saved |
| `INQUIRY_DAILY_LIMIT` | Most requests saved per day (Asia/Seoul). Default 30 |

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Deployment

Vercel project `onttle-examples-academy-homepage`, Root Directory `academy-homepage`, served at `https://example.onttle.com/academy-homepage`. Set the variables above in Vercel (the secret key as Sensitive, `DEMO_MODE=true` for the public demo).
