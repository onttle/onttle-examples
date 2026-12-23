import type { Metadata } from "next";
import Link from "next/link";
import { CaseCard } from "@/components/case-card";
import { ContactCta } from "@/components/contact-cta";
import { SectionError } from "@/components/section-error";
import { getCaseStudies, getCategories, getVariables } from "@/lib/onttle";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies, filtered by service.",
  alternates: { canonical: "/work" },
};

/**
 * Every case study, with service tabs. The tabs are plain links (`/work?service=<category value id>`), so a filtered
 * view can be shared and works without JavaScript. Reading `searchParams` renders this page per request; the Onttle
 * reads behind it are still cached for 60 seconds.
 * The filter is applied here, on the list already read for the cards: one case carries several services (a CATEGORY
 * column with "multiple"), and a case shows under each of them.
 */
export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  const { service } = await searchParams;
  const [studies, categories, vars] = await Promise.all([getCaseStudies(), getCategories(), getVariables()]);
  if (studies === null) {
    return (
      <div className="pt-12">
        <h1 className="mb-6 text-3xl font-bold tracking-tight text-foreground">Work</h1>
        <SectionError />
      </div>
    );
  }

  // Tabs in the order of the "Service" category in the dashboard, and only for services that have a case.
  // When the categories could not be read, the tabs are left out and every case is shown.
  const tabs = (categories?.services ?? []).filter((c) => studies.some((s) => s.services.some((v) => v.id === c.id)));
  const active = tabs.find((tab) => tab.id === (typeof service === "string" ? service : undefined)) ?? null;
  const shown = active ? studies.filter((s) => s.services.some((v) => v.id === active.id)) : studies;
  const tabClass = (on: boolean) =>
    `shrink-0 px-4 py-2 text-sm font-semibold ${on ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-border"}`;

  return (
    <div className="pt-12">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Work</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        {active ? `${shown.length} of ${studies.length} case studies · ${active.name}` : `${studies.length} case studies`}
      </p>
      {tabs.length > 0 && (
        <nav aria-label="Filter by service" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1">
          <Link href="/work" aria-current={active ? undefined : "page"} className={tabClass(!active)}>
            All
          </Link>
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={`/work?service=${tab.id}`}
              aria-current={active?.id === tab.id ? "page" : undefined}
              className={tabClass(active?.id === tab.id)}
            >
              {tab.name}
            </Link>
          ))}
        </nav>
      )}
      {shown.length === 0 ? (
        <p className="text-muted-foreground">No case studies are published yet.</p>
      ) : (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((study, i) => (
            <CaseCard key={study.id} study={study} eager={i < 3} />
          ))}
        </div>
      )}
      <ContactCta vars={vars} />
    </div>
  );
}
