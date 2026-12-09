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
  if (!notices.length) return <p className="text-stone-500">No notices right now.</p>;
  return (
    <ul className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
      {notices.map((notice) => {
        const dates = noticeDates(notice);
        return (
          <li key={notice.id}>
            <Link href={`/notices/${notice.slug}`} className="flex items-start gap-3 px-4 py-4 hover:bg-stone-50">
              {notice.isPinned && (
                <span className="mt-0.5 shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">
                  Pinned
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-stone-900">{notice.title}</span>
                {dates && <span className="mt-0.5 block text-sm text-stone-500">{dates}</span>}
              </span>
              <span aria-hidden="true" className="text-stone-400">
                ›
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
