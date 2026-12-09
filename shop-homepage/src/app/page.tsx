import Link from "next/link";
import { HoursTable } from "@/components/hours-table";
import { MenuCard } from "@/components/menu-card";
import { NoticeList } from "@/components/notice-list";
import { SectionError } from "@/components/section-error";
import { telHref } from "@/lib/format";
import { getActiveNotices, getBusinessHours, getSignatureMenu, getVariables } from "@/lib/onttle";
import { todayInSeoul } from "@/lib/today";

// ISR: the owner's dashboard edits send no webhook, so the page is rebuilt at most every 60 seconds.
export const revalidate = 60;

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-stone-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const bigButton =
  "flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl px-5 text-lg font-semibold shadow-sm";

export default async function HomePage() {
  const today = todayInSeoul();
  const [vars, notices, signature, hours] = await Promise.all([
    getVariables(),
    getActiveNotices(today.date),
    getSignatureMenu(),
    getBusinessHours(),
  ]);
  const v = vars ?? {};
  const visitLines = [
    { label: "Address", value: v.address },
    { label: "Directions", value: v.directions },
    { label: "Parking", value: v.parking },
  ].filter((line): line is { label: string; value: string } => Boolean(line.value));

  return (
    <>
      {v.holiday_notice && (
        <p role="status" className="-mx-4 bg-amber-800 px-4 py-2.5 text-center text-sm font-semibold text-white">
          {v.holiday_notice}
        </p>
      )}

      {/* Hero */}
      <section className="pt-8">
        {vars === null ? (
          <SectionError />
        ) : (
          <>
            {v.shop_name && <h1 className="text-3xl font-bold tracking-tight text-stone-900">{v.shop_name}</h1>}
            {v.shop_tagline && <p className="mt-2 text-lg text-stone-600">{v.shop_tagline}</p>}
            {v.phone && (
              <div className="mt-6 flex">
                <a href={telHref(v.phone)} className={`${bigButton} bg-amber-800 text-white`}>
                  <span aria-hidden="true">📞</span> Call {v.phone}
                </a>
              </div>
            )}
          </>
        )}
      </section>

      <Section
        title="Notices"
        action={
          <Link href="/notices" className="text-sm font-medium text-amber-800 underline">
            All notices
          </Link>
        }
      >
        {notices === null ? <SectionError /> : <NoticeList notices={notices.slice(0, 3)} />}
      </Section>

      <Section
        title="Our favorites"
        action={
          <Link href="/menu" className="text-sm font-medium text-amber-800 underline">
            Full menu
          </Link>
        }
      >
        {signature === null ? (
          <SectionError />
        ) : signature.length === 0 ? (
          <p className="text-stone-500">Check the full menu for today&apos;s bread.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {signature.slice(0, 4).map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </Section>

      <Section title="Opening hours">
        {hours === null ? <SectionError /> : <HoursTable hours={hours} today={today.dayOfWeek} />}
        {v.hours_note && <p className="mt-3 text-sm text-stone-600">{v.hours_note}</p>}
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
                    <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">{line.label}</dt>
                    <dd className="text-stone-900">{line.value}</dd>
                  </div>
                ))}
              </dl>
              {v.map_url && (
                <div className="mt-5 flex">
                  <a
                    href={v.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${bigButton} border border-stone-300 bg-white text-stone-900`}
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
