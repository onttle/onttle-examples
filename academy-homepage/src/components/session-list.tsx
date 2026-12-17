import Link from "next/link";
import type { SessionWithClass } from "@/lib/onttle";
import { StatusBadge } from "./status-badge";

/** Sessions of one day: time, class (linked), teacher and room. */
export function SessionList({ sessions, empty }: { sessions: SessionWithClass[]; empty: string }) {
  if (!sessions.length) return <p className="text-muted-foreground">{empty}</p>;
  return (
    <ul className="divide-y divide-border border-y border-border">
      {sessions.map((s) => (
        <li key={s.id} className="flex gap-4 py-3">
          <p className="w-24 shrink-0 font-mono text-sm text-foreground tabular-nums">
            {s.start}
            {s.end && `–${s.end}`}
          </p>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/classes/${s.class.slug}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
                {s.class.title}
              </Link>
              <StatusBadge status={s.class.enrollmentStatus} />
            </div>
            <p className="text-sm text-muted-foreground">
              {[s.class.teacher?.name, s.room].filter(Boolean).join(" · ")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
