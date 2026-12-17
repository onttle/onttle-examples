import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bigButton } from "@/components/section";
import { SectionError } from "@/components/section-error";
import { StatusBadge } from "@/components/status-badge";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { DAY_NAMES, WEEK_ORDER, formatFee } from "@/lib/format";
import { type ClassDetail, type Session, type Teacher, getClass, getSessions, getTeachers, getVariables } from "@/lib/onttle";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;
// No class is prerendered at build time; each one is rendered on its first visit, then cached like the other pages.
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

/**
 * The owner writes the search title, description and share image in the row's SEO tab; this only reads them.
 * An empty field falls back to the content: seo_title → title, seo_description → summary, seo_image → the default
 * image set in the layout.
 */
export async function generateMetadata({ params }: PageProps<"/classes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cls = await getClass(slug);
  if (cls === null || cls === "missing") return { title: "Class" };

  const title = cls.seoTitle || cls.title;
  const description = cls.seoDescription || cls.summary || undefined;
  const url = `${SITE_URL}/classes/${cls.slug}`;
  // /photo/<id> on this site, never Onttle's signed URL: a link preview may be fetched long after this page was built.
  // seoImageUrl already carries the basePath, so the origin alone is put in front of it.
  // A page's openGraph replaces the layout's (no merge), so the default image is named again here.
  const images = [cls.seoImageUrl ? `${new URL(SITE_URL).origin}${cls.seoImageUrl}` : "/og.png"];
  return {
    // seo_title is the whole title the owner wants in search results: the "· academy name" template is not added.
    title: cls.seoTitle ? { absolute: cls.seoTitle } : cls.title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** schema.org Course, from values that exist in Onttle only. A missing value leaves its property out. */
function courseJsonLd(cls: ClassDetail, teacher: Teacher | null, sessions: Session[], provider: { name?: string; address?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: cls.title,
    ...(cls.summary && { description: cls.summary }),
    url: `${SITE_URL}/classes/${cls.slug}`,
    ...(cls.level && { educationalLevel: cls.level.name }),
    ...(provider.name && {
      provider: {
        "@type": "EducationalOrganization",
        name: provider.name,
        url: SITE_URL,
        ...(provider.address && { address: provider.address }),
      },
    }),
    ...(cls.monthlyFee != null && {
      offers: { "@type": "Offer", category: "Paid", price: cls.monthlyFee, priceCurrency: "KRW" },
    }),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Onsite",
      ...(teacher && { instructor: { "@type": "Person", name: teacher.name } }),
      ...(sessions.length > 0 && {
        courseSchedule: {
          "@type": "Schedule",
          repeatFrequency: "Weekly",
          byDay: [...new Set(sessions.map((s) => `https://schema.org/${DAY_NAMES[s.dayOfWeek]}`))],
        },
      }),
    },
  };
}

export default async function ClassPage({ params }: PageProps<"/classes/[slug]">) {
  const { slug } = await params;
  const [cls, teachers, allSessions, vars] = await Promise.all([getClass(slug), getTeachers(), getSessions(), getVariables()]);
  if (cls === "missing") notFound();
  if (cls === null) {
    return (
      <div className="pt-8">
        <SectionError />
      </div>
    );
  }

  // REFERENCE columns hold ids only: the teacher and the sessions are found in their own lists.
  const teacher = teachers?.find((t) => t.id === cls.teacherId) ?? null;
  const sessions = (allSessions ?? [])
    .filter((s) => s.classId === cls.id)
    .sort((a, b) => WEEK_ORDER.indexOf(a.dayOfWeek as 0) - WEEK_ORDER.indexOf(b.dayOfWeek as 0) || a.start.localeCompare(b.start));
  const fee = formatFee(cls.monthlyFee);
  const closed = cls.enrollmentStatus?.name === "Closed";
  const facts = [
    { label: "Instrument", value: cls.instrument?.name },
    { label: "Level", value: cls.level?.name },
    { label: "Age group", value: cls.ageGroup?.name },
    { label: "Monthly fee", value: fee },
    { label: "Lessons per week", value: cls.lessonsPerWeek?.toString() },
    { label: "Group size", value: cls.capacity != null ? `Up to ${cls.capacity}` : null },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  const jsonLd = courseJsonLd(cls, teacher, sessions, { name: vars?.academy_name, address: vars?.address });

  return (
    <article className="pt-8">
      {/* "<" escaped so that a value can never close the script element */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href="/classes" className="text-sm font-medium text-foreground underline underline-offset-4">
        ← All classes
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3">
        <h1 className="min-w-0 text-2xl font-bold tracking-tight text-foreground">{cls.title}</h1>
        <StatusBadge status={cls.enrollmentStatus} />
      </div>
      {cls.summary && <p className="mt-2 text-lg text-muted-foreground">{cls.summary}</p>}

      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-border py-4 sm:grid-cols-3">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{f.label}</dt>
            <dd className="text-foreground">{f.value}</dd>
          </div>
        ))}
      </dl>

      {/* EDITOR column: Onttle returns the description as rendered HTML, written by the academy in the dashboard. */}
      {cls.descriptionHtml && <div className="class-body mt-6" dangerouslySetInnerHTML={{ __html: cls.descriptionHtml }} />}

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold text-foreground">Class times</h2>
        {allSessions === null ? (
          <SectionError />
        ) : sessions.length === 0 ? (
          <p className="text-muted-foreground">Times are not set yet.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap justify-between gap-x-4 py-3">
                <span className="font-semibold text-foreground">{DAY_NAMES[s.dayOfWeek]}</span>
                <span className="font-mono text-sm text-foreground tabular-nums">
                  {s.start}
                  {s.end && `–${s.end}`}
                  {s.room && <span className="font-sans text-muted-foreground"> · {s.room}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold text-foreground">Teacher</h2>
        {teachers === null ? (
          <SectionError />
        ) : !teacher ? (
          <p className="text-muted-foreground">The teacher is not assigned yet.</p>
        ) : (
          <Link href={`/teachers#${teacher.slug}`} className="flex gap-4 border border-border p-4 hover:bg-muted">
            <TeacherAvatar teacher={teacher} className="h-20 w-20 shrink-0 text-xl" />
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{teacher.name}</p>
              {teacher.roleTitle && <p className="text-sm text-muted-foreground">{teacher.roleTitle}</p>}
              {teacher.bio && <p className="mt-2 text-sm text-foreground">{teacher.bio}</p>}
            </div>
          </Link>
        )}
      </section>

      <div className="mt-8 flex">
        {closed ? (
          <p className="flex-1 bg-muted px-4 py-4 text-center text-muted-foreground">Enrollment for this class is closed.</p>
        ) : (
          <Link href={`/trial?class=${encodeURIComponent(cls.slug)}`} className={`${bigButton} bg-primary text-primary-foreground`}>
            Book a trial lesson
          </Link>
        )}
      </div>
    </article>
  );
}
