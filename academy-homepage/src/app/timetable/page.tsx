import type { Metadata } from "next";
import Link from "next/link";
import { DayTabs } from "@/components/day-tabs";
import { SectionError } from "@/components/section-error";
import { SessionList } from "@/components/session-list";
import { DAY_NAMES, DAY_SHORT, WEEK_ORDER } from "@/lib/format";
import { getAcademy } from "@/lib/onttle";
import { todayInSeoul } from "@/lib/today";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Timetable",
  description: "The weekly timetable: every class by day, time and room.",
};

export default async function TimetablePage() {
  const academy = await getAcademy();
  const today = todayInSeoul().dayOfWeek;

  if (academy === null) {
    return (
      <div className="pt-8">
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-foreground">Weekly timetable</h1>
        <SectionError />
      </div>
    );
  }

  // Monday first; a day with no session (Sunday, here) gets no tab and no column.
  const days = WEEK_ORDER.map((day) => ({ day, sessions: academy.sessions.filter((s) => s.dayOfWeek === day) })).filter(
    (d) => d.sessions.length > 0,
  );

  return (
    <div className="pt-8">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Weekly timetable</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Classes repeat every week at these times.</p>

      {days.length === 0 ? (
        <p className="text-muted-foreground">The timetable is empty for now.</p>
      ) : (
        <>
          {/* Phone: one day at a time */}
          <div className="md:hidden">
            <DayTabs
              initial={days.some((d) => d.day === today) ? today : days[0]!.day}
              days={days.map((d) => ({
                day: d.day,
                label: d.day === today ? `${DAY_SHORT[d.day]} · today` : DAY_SHORT[d.day]!,
                panel: <SessionList sessions={d.sessions} empty="No classes." />,
              }))}
            />
          </div>

          {/* Wide screens: the whole week as a table, one column per day */}
          <div className="hidden md:block">
            <table className="w-full table-fixed border-collapse text-sm">
              <thead>
                <tr>
                  {days.map((d) => (
                    <th
                      key={d.day}
                      scope="col"
                      className={`border border-border px-2 py-2 text-left font-semibold ${
                        d.day === today ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      {DAY_NAMES[d.day]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {days.map((d) => (
                    <td key={d.day} className="border border-border p-2 align-top">
                      <ul className="space-y-3">
                        {d.sessions.map((s) => (
                          <li key={s.id}>
                            <p className="font-mono text-xs text-muted-foreground tabular-nums">
                              {s.start}
                              {s.end && `–${s.end}`}
                            </p>
                            <Link
                              href={`/classes/${s.class.slug}`}
                              className="font-semibold text-foreground underline-offset-4 hover:underline"
                            >
                              {s.class.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {[s.class.teacher?.name, s.room].filter(Boolean).join(" · ")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
