import Link from "next/link";
import type { Notice } from "@/lib/onttle";
import { formatDate } from "@/lib/format";

export function noticeDates(notice: Notice) {
  const from = formatDate(notice.startsOn);
  const to = formatDate(notice.endsOn);
  if (from && to) return `${from} – ${to}`;
  if (from) return `From ${from}`;
  if (to) return `Until ${to}`;
  return null;
}

export function NoticeList({ notices }: { notices: Notice[] }) {
  if (!notices.length) return <p className="text-muted-foreground">No notices right now.</p>;
  return (
    <ul className="divide-y divide-border rounded-2xl border border-border bg-background">
      {notices.map((notice) => {
        const dates = noticeDates(notice);
        return (
          <li key={notice.id}>
            <Link href={`/notices/${notice.slug}`} className="flex items-start gap-3 px-4 py-4 hover:bg-muted">
              {notice.isPinned && (
                <span className="mt-0.5 shrink-0 rounded bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground">
                  Pinned
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-foreground">{notice.title}</span>
                {dates && <span className="mt-0.5 block text-sm text-muted-foreground">{dates}</span>}
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                ›
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
