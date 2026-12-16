# Onttle Examples

Example websites that use [Onttle](https://onttle.com) as a headless CMS and REST API. Each example is an independent Next.js app, and the build process is recorded in its `docs/BUILD_LOG.md` (in Korean).

| Example | What it is |
| --- | --- |
| [blog](blog) | A tech blog built on Onttle (list, detail, tags, BM25 search) — [example.onttle.com/blog](https://example.onttle.com/blog) |
| [help-center](help-center) | An AI help center built on Onttle (FAQs, semantic search, AI answers with sources) — [example.onttle.com/help-center](https://example.onttle.com/help-center) |
| [i18n-landing](i18n-landing) | A Korean and English landing page built on Onttle (translations, variables, localized columns, publishable key only) — [example.onttle.com/i18n-landing](https://example.onttle.com/i18n-landing) |
| [feedback-board](feedback-board) | A members-only feedback board built on Onttle (sign-up, e-mail verification, permission rules, member writes) — [example.onttle.com/feedback-board](https://example.onttle.com/feedback-board) |
| [event-rsvp](event-rsvp) | A login-free meetup RSVP page built on Onttle (REFERENCE column, webhook, secret-key-only table for personal data, seat limit) — [example.onttle.com/event-rsvp](https://example.onttle.com/event-rsvp) |
| [photo-portfolio](photo-portfolio) | A photo portfolio built on Onttle (OCR and AI file descriptions as alt text and tags, thumbnail presets, semantic search over file descriptions) — [example.onttle.com/photo-portfolio](https://example.onttle.com/photo-portfolio) |
| [academy-homepage](academy-homepage) | A mobile-first music academy homepage template built on Onttle (class pages with SEO fields, weekly timetable, teachers by REFERENCE, trial-lesson inquiries the owner handles in Onttle) — [example.onttle.com/academy-homepage](https://example.onttle.com/academy-homepage) |

Every example is deployed at `https://example.onttle.com/<name>`.

- Docs: https://onttle.com/docs

## Deploy an example

The blog example can be deployed to Vercel from this button. Prepare an Onttle project first, as described in [blog/README.md](blog/README.md#preparing-the-onttle-project).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fonttle%2Fonttle-examples%2Ftree%2Fmain%2Fblog)

## License

[MIT](LICENSE)
