import type { Metadata } from "next";
import Link from "next/link";
import { ContactCta } from "@/components/contact-cta";
import { SectionError } from "@/components/section-error";
import { getCaseStudies, getServices, getVariables } from "@/lib/onttle";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Services",
  description: "What the studio does, with a starting price and the case studies for each service.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [services, studies, vars] = await Promise.all([getServices(), getCaseStudies(), getVariables()]);
  return (
    <div className="pt-12">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Services</h1>
      <p className="mt-2 mb-8 text-muted-foreground">Each service links to the work we did under it.</p>
      {services === null ? (
        <SectionError />
      ) : services.length === 0 ? (
        <p className="text-muted-foreground">Services are not listed yet.</p>
      ) : (
        <ul className="border-t border-border">
          {services.map((service) => {
            // A service row and a case study share a value of the "Service" category: cases are counted by its id.
            const categoryId = service.category?.id;
            const count = categoryId ? (studies?.filter((s) => s.services.some((v) => v.id === categoryId)).length ?? 0) : 0;
            return (
              <li key={service.id} id={service.slug} className="grid scroll-mt-20 gap-4 border-b border-border py-8 sm:grid-cols-[16rem_1fr]">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{service.title}</h2>
                  {service.startingPrice && <p className="mt-1 text-sm text-muted-foreground">{service.startingPrice}</p>}
                </div>
                <div className="min-w-0">
                  {service.summary && <p className="text-lg text-foreground">{service.summary}</p>}
                  {service.descriptionHtml && (
                    <div className="rich-body mt-4 text-muted-foreground" dangerouslySetInnerHTML={{ __html: service.descriptionHtml }} />
                  )}
                  {count > 0 && (
                    <Link href={`/work?service=${categoryId}`} className="font-medium text-foreground underline underline-offset-4">
                      {count === 1 ? "1 case study" : `${count} case studies`} →
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ContactCta vars={vars} />
    </div>
  );
}
