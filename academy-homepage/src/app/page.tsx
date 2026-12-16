import Link from "next/link";
import { ClassCard } from "@/components/class-card";
import { Section, bigButton, moreLink } from "@/components/section";
import { SectionError } from "@/components/section-error";
import { SessionList } from "@/components/session-list";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { DAY_NAMES, telHref } from "@/lib/format";
import { getAcademy, getVariables } from "@/lib/onttle";
import { todayInSeoul } from "@/lib/today";

// ISR: the owner's dashboard edits send no webhook, so the page is rebuilt at most every 60 seconds.
export const revalidate = 60;

// Classes a visitor can still join, by the value names of the "Enrollment status" category
const ENROLLING = new Set(["Open", "Few seats left"]);

export default async function HomePage() {
  const today = todayInSeoul();
  const [vars, academy] = await Promise.all([getVariables(), getAcademy()]);
  const v = vars ?? {};
  const visitLines = [
    { label: "Address", value: v.address },
    { label: "Directions", value: v.directions },
    { label: "Parking", value: v.parking },
    { label: "Office hours", value: v.office_hours },
  ].filter((line): line is { label: string; value: string } => Boolean(line.value));

  return (
    <>
      {v.notice_banner && (
        <p role="status" className="-mx-4 bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground">
          {v.notice_banner}
        </p>
      )}

      {/* Hero */}
      <section className="pt-8">
        {vars === null ? (
          <SectionError />
        ) : (
          <>
            {v.academy_name && <h1 className="text-3xl font-bold tracking-tight text-foreground">{v.academy_name}</h1>}
            {v.tagline && <p className="mt-2 text-lg text-muted-foreground">{v.tagline}</p>}
          </>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/trial" className={`${bigButton} bg-primary text-primary-foreground`}>
            Book a trial lesson
          </Link>
          {v.phone && (
            <a href={telHref(v.phone)} className={`${bigButton} border border-border bg-background text-foreground`}>
              <span aria-hidden="true">📞</span> Call {v.phone}
            </a>
          )}
        </div>
        {v.trial_lesson_note && <p className="mt-3 text-sm text-muted-foreground">{v.trial_lesson_note}</p>}
      </section>

      <Section
        title="Now enrolling"
        action={
          <Link href="/classes" className={moreLink}>
            All classes
          </Link>
        }
      >
        {academy === null ? (
          <SectionError />
        ) : (
          (() => {
            const enrolling = academy.classes.filter((c) => c.enrollmentStatus && ENROLLING.has(c.enrollmentStatus.name));
            return enrolling.length === 0 ? (
              <p className="text-muted-foreground">No class is enrolling right now. See all classes for waitlists.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {enrolling.slice(0, 4).map((cls) => (
                  <ClassCard key={cls.id} cls={cls} />
                ))}
              </div>
            );
          })()
        )}
      </Section>

      <Section
        title={`Today · ${DAY_NAMES[today.dayOfWeek] ?? ""}`}
        action={
          <Link href="/timetable" className={moreLink}>
            Weekly timetable
          </Link>
        }
      >
        {academy === null ? (
          <SectionError />
        ) : (
          <SessionList
            sessions={academy.sessions.filter((s) => s.dayOfWeek === today.dayOfWeek)}
            empty="No classes today."
          />
        )}
      </Section>

      <Section
        title="Teachers"
        action={
          <Link href="/teachers" className={moreLink}>
            Meet the teachers
          </Link>
        }
      >
        {academy === null ? (
          <SectionError />
        ) : (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-5">
            {academy.teachers.map((t) => (
              <li key={t.id}>
                <Link href={`/teachers#${t.slug}`} className="block">
                  <TeacherAvatar teacher={t} className="aspect-square w-full text-2xl" />
                  <p className="mt-2 font-semibold text-foreground">{t.name}</p>
                  {t.roleTitle && <p className="text-sm text-muted-foreground">{t.roleTitle}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {(vars === null || visitLines.length > 0 || v.map_url) && (
        <Section title="Visit us">
          {vars === null ? (
            <SectionError />
          ) : (
            <>
              <dl className="space-y-3">
                {visitLines.map((line) => (
                  <div key={line.label}>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{line.label}</dt>
                    <dd className="text-foreground">{line.value}</dd>
                  </div>
                ))}
              </dl>
              {v.map_url && (
                <div className="mt-5 flex">
                  <a
                    href={v.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${bigButton} border border-border bg-background text-foreground`}
                  >
                    <span aria-hidden="true">🗺️</span> Open in Maps
                  </a>
                </div>
              )}
            </>
          )}
        </Section>
      )}
    </>
  );
}
