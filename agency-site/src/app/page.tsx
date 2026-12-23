import Link from "next/link";
import { CaseCard } from "@/components/case-card";
import { ContactCta } from "@/components/contact-cta";
import { Quote } from "@/components/quote";
import { Section, button, moreLink } from "@/components/section";
import { SectionError } from "@/components/section-error";
import { getCaseStudies, getServices, getTestimonials, getVariables } from "@/lib/onttle";

// ISR: the studio's dashboard edits send no webhook, so the page is rebuilt at most every 60 seconds.
export const revalidate = 60;

export default async function HomePage() {
  const [vars, studies, services, testimonials] = await Promise.all([
    getVariables(),
    getCaseStudies(),
    getServices(),
    getTestimonials(),
  ]);
  const v = vars ?? {};
  // `featured` (BOOLEAN) picks the home page's cases. With none ticked, the first three by sort_order are shown.
  const featured = studies?.filter((s) => s.featured) ?? [];
  const shown = (featured.length > 0 ? featured : (studies ?? [])).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="pt-14 sm:pt-20">
        {vars === null ? (
          <SectionError />
        ) : (
          <>
            {v.studio_name && (
              <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">{v.studio_name}</p>
            )}
            <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-balance text-foreground sm:text-5xl">
              {v.tagline ?? v.studio_name ?? "Studio"}
            </h1>
          </>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/work" className={`${button} bg-primary text-primary-foreground`}>
            See our work
          </Link>
          <Link href="/services" className={`${button} border border-border bg-background text-foreground`}>
            What we do
          </Link>
        </div>
      </section>

      <Section
        title="Selected work"
        action={
          <Link href="/work" className={moreLink}>
            All work
          </Link>
        }
      >
        {studies === null ? (
          <SectionError />
        ) : shown.length === 0 ? (
          <p className="text-muted-foreground">Case studies are on their way.</p>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-3">
            {shown.map((study) => (
              <CaseCard key={study.id} study={study} eager />
            ))}
          </div>
        )}
      </Section>

      <Section
        title="Services"
        action={
          <Link href="/services" className={moreLink}>
            All services
          </Link>
        }
      >
        {services === null ? (
          <SectionError />
        ) : services.length === 0 ? (
          <p className="text-muted-foreground">Services are not listed yet.</p>
        ) : (
          <ul className="grid pt-px pl-px sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <li key={service.id} className="-mt-px -ml-px border border-border">
                <Link href={`/services#${service.slug}`} className="block h-full p-5 hover:bg-muted">
                  <h3 className="font-semibold text-foreground">{service.title}</h3>
                  {service.summary && <p className="mt-1 text-sm text-muted-foreground">{service.summary}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {(testimonials === null || testimonials.length > 0) && (
        <Section title="What clients say">
          {testimonials === null ? (
            <SectionError />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <li key={t.id}>
                  {/* REFERENCE column: the testimonial carries the case study's id; the case is found in the list. */}
                  <Quote testimonial={t} study={studies?.find((s) => s.id === t.caseStudyId)} />
                </li>
              ))}
            </ul>
          )}
        </Section>
      )}

      <ContactCta vars={vars} />
    </>
  );
}
