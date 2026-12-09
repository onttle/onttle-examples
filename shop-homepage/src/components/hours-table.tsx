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
        <p className="mb-3 rounded-xl bg-muted px-4 py-3 text-foreground">
          <span className="font-semibold">Today ({todays.label}):</span> {hoursText(todays)}
          {todays.note && <span className="block text-sm text-muted-foreground">{todays.note}</span>}
        </p>
      )}
      <table className="w-full text-left text-sm">
        <tbody>
          {week.map((day) => {
            const isToday = day.dayOfWeek === today;
            return (
              <tr key={day.dayOfWeek} className={`border-b border-border ${isToday ? "font-semibold text-foreground" : ""}`}>
                <th scope="row" className="py-2 pr-4 font-medium">
                  {day.label}
                  {isToday && <span className="ml-2 text-xs font-semibold uppercase tracking-wide">Today</span>}
                </th>
                <td className="py-2 text-right">
                  {hoursText(day)}
                  {day.isClosed && day.note && <span className="block text-xs font-normal text-muted-foreground">{day.note}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
