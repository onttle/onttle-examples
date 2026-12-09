import type { BusinessHours } from "@/lib/onttle";

function hoursText(day: BusinessHours) {
  if (day.isClosed) return "Closed";
  if (day.open && day.close) return `${day.open} – ${day.close}`;
  return "—";
}

/** The week from Monday, with today's row (Asia/Seoul) highlighted. No "open now": the page is cached for 60 s. */
export function HoursTable({ hours, today }: { hours: BusinessHours[]; today: number }) {
  const week = [...hours.slice(1), hours[0]];
  const todays = hours[today];
  return (
    <div>
      {todays && (
        <p className="mb-3 rounded-xl bg-amber-50 px-4 py-3 text-amber-950">
          <span className="font-semibold">Today ({todays.label}):</span> {hoursText(todays)}
          {todays.note && <span className="block text-sm text-amber-900/80">{todays.note}</span>}
        </p>
      )}
      <table className="w-full text-left text-sm">
        <tbody>
          {week.map((day) => {
            const isToday = day.dayOfWeek === today;
            return (
              <tr key={day.dayOfWeek} className={`border-b border-stone-100 ${isToday ? "font-semibold text-amber-900" : ""}`}>
                <th scope="row" className="py-2 pr-4 font-medium">
                  {day.label}
                  {isToday && <span className="ml-2 text-xs font-semibold uppercase tracking-wide">Today</span>}
                </th>
                <td className="py-2 text-right">
                  {hoursText(day)}
                  {day.isClosed && day.note && <span className="block text-xs font-normal text-stone-500">{day.note}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
