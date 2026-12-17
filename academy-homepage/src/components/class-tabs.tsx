"use client";

import { useState } from "react";
import type { AcademyClass, Category } from "@/lib/onttle";
import { ClassCard } from "./class-card";

const ALL = "all";

/** Instrument tabs in the dashboard's order. Switching is client state: the page stays one cached (ISR) render. */
export function ClassTabs({ instruments, classes }: { instruments: Category[]; classes: AcademyClass[] }) {
  // Only tabs that have classes
  const tabs = [{ id: ALL, name: "All" }, ...instruments.filter((i) => classes.some((c) => c.instrument?.id === i.id))];
  const [active, setActive] = useState(ALL);
  const shown = active === ALL ? classes : classes.filter((c) => c.instrument?.id === active);

  if (!classes.length) return <p className="text-muted-foreground">No classes are listed right now.</p>;

  return (
    <div>
      <div role="tablist" aria-label="Instruments" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            onClick={() => setActive(tab.id)}
            className={`shrink-0 px-4 py-2 text-sm font-semibold ${
              active === tab.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mt-4 grid gap-3 sm:grid-cols-2">
        {shown.map((cls) => (
          <ClassCard key={cls.id} cls={cls} />
        ))}
      </div>
    </div>
  );
}
