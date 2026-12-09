import type { MenuItem } from "@/lib/onttle";
import { formatPrice } from "@/lib/format";
import { MenuPhoto } from "./menu-photo";

export function MenuCard({ item }: { item: MenuItem }) {
  const price = formatPrice(item.price);
  return (
    <article
      className={`flex gap-4 rounded-2xl border border-border bg-background p-3 ${item.isSoldOut ? "opacity-60" : ""}`}
    >
      <MenuPhoto
        url={item.photoUrl}
        alt={item.photoAlt}
        category={item.category?.name ?? null}
        className="h-24 w-24 shrink-0 rounded-xl"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-foreground">{item.name}</h3>
          {item.isSoldOut && (
            <span className="bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">Sold out</span>
          )}
        </div>
        {item.description && <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>}
        {price && <p className="mt-2 font-semibold text-foreground">{price}</p>}
      </div>
    </article>
  );
}
