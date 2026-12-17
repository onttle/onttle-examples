import type { Metadata } from "next";
import Link from "next/link";
import { SectionError } from "@/components/section-error";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { getAcademy } from "@/lib/onttle";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Teachers",
  description: "The teachers and the classes each of them teaches.",
};

export default async function TeachersPage() {
  const academy = await getAcademy();
  return (
    <div className="pt-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-foreground">Teachers</h1>
      {academy === null ? (
        <SectionError />
      ) : academy.teachers.length === 0 ? (
        <p className="text-muted-foreground">No teachers are listed right now.</p>
      ) : (
        <ul className="space-y-8">
          {academy.teachers.map((t) => (
            // scroll-mt: the sticky header must not cover the name when /teachers#<slug> is opened
            <li key={t.id} id={t.slug} className="flex scroll-mt-28 gap-4">
              <TeacherAvatar teacher={t} className="h-24 w-24 shrink-0 text-2xl sm:h-32 sm:w-32" />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-foreground">{t.name}</h2>
                {t.roleTitle && <p className="text-sm text-muted-foreground">{t.roleTitle}</p>}
                {t.bio && <p className="mt-2 text-foreground">{t.bio}</p>}
                {t.classes.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {t.classes.map((c) => (
                      <li key={c.id}>
                        <Link href={`/classes/${c.slug}`} className="inline-block bg-muted px-3 py-1.5 text-sm font-medium text-foreground hover:bg-border">
                          {c.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
