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

Every example is deployed at `https://example.onttle.com/<name>`.

- Docs: https://onttle.com/docs

## Deploy an example

The blog example can be deployed to Vercel from this button. Prepare an Onttle project first, as described in [blog/README.md](blog/README.md#preparing-the-onttle-project).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fonttle%2Fonttle-examples%2Ftree%2Fmain%2Fblog&env=ONTTLE_PROJECT_ID,ONTTLE_API_KEY,REVALIDATE_SECRET,NEXT_PUBLIC_SITE_URL&envDescription=Onttle%20project%20ID%20and%20secret%20key%2C%20a%20random%20string%20for%20%2Fapi%2Frevalidate%2C%20and%20the%20public%20URL%20including%20%2Fblog&envLink=https%3A%2F%2Fgithub.com%2Fonttle%2Fonttle-examples%2Ftree%2Fmain%2Fblog%23running&project-name=onttle-blog&repository-name=onttle-blog&demo-title=A%20Tech%20Blog%20Built%20on%20Onttle&demo-description=A%20Next.js%20tech%20blog%20that%20reads%20its%20posts%20from%20the%20Onttle%20headless%20CMS&demo-url=https%3A%2F%2Fexample.onttle.com%2Fblog)

## License

[MIT](LICENSE)
