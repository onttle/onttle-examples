import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactCta } from "@/components/contact-cta";
import { Picture } from "@/components/picture";
import { Quote } from "@/components/quote";
import { SectionError } from "@/components/section-error";
import { hostOf, safeHttpUrl } from "@/lib/format";
import { getCaseStudy, getTestimonials, getVariables } from "@/lib/onttle";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;
// No case is prerendered at build time; each one is rendered on its first visit, then cached like the other pages.
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

/**
 * The studio writes the search title and description in the row's SEO tab; this only reads them.
 * An empty field falls back to the content: seo_title → title, seo_description → summary,
 * seo_image → cover → the default image set in the layout.
 */
export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  if (study === null || study === "missing") return { title: "Case study" };

  const title = study.seoTitle || study.title;
  const description = study.seoDescription || study.summary || undefined;
  const url = `${SITE_URL}/work/${study.slug}`;
  // /file/<id> on this site, never Onttle's signed URL: a link preview may be fetched long after this page was built.
  // The image's src already carries the basePath, so the origin alone is put in front of it.
  // A page's openGraph replaces the layout's (no merge), so the default image is named again here.
  const shareImage = study.seoImage ?? study.cover;
  const images = [shareImage ? `${new URL(SITE_URL).origin}${shareImage.src}` : "/og.png"];
  return {
    // seo_title is the whole title the studio wants in search results: the "· studio name" template is not added.
    title: study.seoTitle ? { absolute: study.seoTitle } : study.title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [study, testimonials, vars] = await Promise.all([getCaseStudy(slug), getTestimonials(), getVariables()]);
  if (study === "missing") notFound();
  if (study === null) {
    return (
      <div className="pt-12">
        <SectionError />
      </div>
    );
  }

  // REFERENCE column: testimonials carry this case's id. A case can have none, one or several.
  const quotes = (testimonials ?? []).filter((t) => t.caseStudyId === study.id);
  const liveUrl = study.liveUrl ? safeHttpUrl(study.liveUrl) : null;
  const facts = [
    { label: "Client", value: study.clientName },
    { label: "Year", value: study.year?.toString() },
    { label: "Industry", value: study.industry?.name },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <article className="pt-10">
      <Link href="/work" className="text-sm font-medium text-foreground underline underline-offset-4">
        ← All work
      </Link>
      <h1 className="mt-5 max-w-3xl text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
        {study.title}
      </h1>
      {study.summary && <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{study.summary}</p>}
      {study.services.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {study.services.map((service) => (
            <li key={service.id}>
              <Link href={`/work?service=${service.id}`} className="block bg-muted px-2.5 py-1 text-sm font-medium text-foreground hover:bg-border">
                {service.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {study.cover && (
        <Picture
          image={study.cover}
          alt={`${study.title}: cover image`}
          minWidth={1600}
          eager
          className="mt-8 aspect-[3/2] w-full object-cover"
        />
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0">
          {study.resultMetric && (
            <p className="mb-6 border-l-4 border-primary pl-4 text-xl font-semibold text-foreground">{study.resultMetric}</p>
          )}
          {/* EDITOR column: Onttle returns the body as rendered HTML, written by the studio in the dashboard. */}
          {study.bodyHtml && <div className="rich-body max-w-2xl" dangerouslySetInnerHTML={{ __html: study.bodyHtml }} />}
        </div>
        {(facts.length > 0 || liveUrl) && (
          <dl className="order-first grid h-fit grid-cols-2 gap-4 border-y border-border py-4 lg:order-none lg:grid-cols-1">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{f.label}</dt>
                <dd className="text-foreground">{f.value}</dd>
              </div>
            ))}
            {liveUrl && (
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Website</dt>
                <dd>
                  {/* Clients here are made up and their addresses end in .example, so the link goes nowhere real. */}
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline underline-offset-4">
                    {hostOf(liveUrl)}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {/* FILE column with "multiple": the gallery, in the order set in the dashboard. Left out when empty. */}
      {study.gallery.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">Gallery</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {study.gallery.map((image, i) => (
              <li key={image.id} className={study.gallery.length % 2 === 1 && i === 0 ? "sm:col-span-2" : undefined}>
                <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`Open image ${i + 1} at full size`}>
                  <Picture
                    image={image}
                    alt={`${study.title}: image ${i + 1} of ${study.gallery.length}`}
                    minWidth={1200}
                    className="aspect-[3/2] w-full object-cover"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {testimonials === null ? (
        <section className="mt-12">
          <SectionError />
        </section>
      ) : (
        quotes.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground">From the client</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {quotes.map((t) => (
                <li key={t.id}>
                  <Quote testimonial={t} />
                </li>
              ))}
            </ul>
          </section>
        )
      )}

      <ContactCta vars={vars} />
    </article>
  );
}
