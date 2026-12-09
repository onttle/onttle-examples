import type { MenuItem } from "@/lib/onttle";
import { formatPrice } from "@/lib/format";
import { MenuPhoto } from "./menu-photo";

export function MenuCard({ item }: { item: MenuItem }) {
  const price = formatPrice(item.price);
  return (
    <article
      className={`flex gap-4 rounded-2xl border border-stone-200 bg-white p-3 ${item.isSoldOut ? "opacity-60" : ""}`}
    >
      <MenuPhoto
        url={item.photoUrl}
        alt={item.photoAlt}
        category={item.category?.name ?? null}
        className="h-24 w-24 shrink-0 rounded-xl"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-stone-900">{item.name}</h3>
          {item.isSoldOut && (
            <span className="rounded-full bg-stone-800 px-2 py-0.5 text-xs font-semibold text-white">Sold out</span>
          )}
        </div>
        {item.description && <p className="mt-1 text-sm text-stone-600">{item.description}</p>}
        {price && <p className="mt-2 font-semibold text-amber-800">{price}</p>}
      </div>
    </article>
  );
}
