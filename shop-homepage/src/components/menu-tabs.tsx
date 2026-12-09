"use client";

import { useState } from "react";
import type { Category, MenuItem } from "@/lib/onttle";
import { MenuCard } from "./menu-card";

/** Category tabs in the dashboard's order. Switching is client state: the page stays one cached (ISR) render. */
export function MenuTabs({ categories, items }: { categories: Category[]; items: MenuItem[] }) {
  // Only tabs that have items; items whose category is not in the list go under "Other".
  const known = new Set(categories.map((c) => c.id));
  const tabs = categories.filter((c) => items.some((i) => i.category?.id === c.id));
  const others = items.filter((i) => !i.category || !known.has(i.category.id));
  if (others.length) tabs.push({ id: "other", name: "Other" });

  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const shown = active === "other" ? others : items.filter((i) => i.category?.id === active);

  if (!tabs.length) return <p className="text-muted-foreground">The menu is empty for now.</p>;

  return (
    <div>
      <div role="tablist" aria-label="Menu categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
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
        {shown.map((item) => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
