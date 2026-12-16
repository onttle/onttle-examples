"use client";

import { useState } from "react";

/**
 * Day tabs for the phone timetable. The panels are rendered on the server and passed in; this only picks which one
 * shows, so the page stays one cached (ISR) render.
 */
export function DayTabs({
  days,
  initial,
}: {
  days: { day: number; label: string; panel: React.ReactNode }[];
  initial: number;
}) {
  const [active, setActive] = useState(initial);
  return (
    <div>
      <div role="tablist" aria-label="Days" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {days.map(({ day, label }) => (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={active === day}
            onClick={() => setActive(day)}
            className={`shrink-0 px-4 py-2 text-sm font-semibold ${
              active === day ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mt-4">
        {days.find((d) => d.day === active)?.panel}
      </div>
    </div>
  );
}
