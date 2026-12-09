/** Shown in place of a menu photo: one emoji per category on a tinted block. */
const STYLES: Record<string, { icon: string; bg: string }> = {
  Bread: { icon: "🍞", bg: "bg-amber-100" },
  Cakes: { icon: "🍰", bg: "bg-rose-100" },
  "Baked goods": { icon: "🧁", bg: "bg-orange-100" },
  Drinks: { icon: "☕", bg: "bg-sky-100" },
};

export function CategoryIcon({ category, className = "" }: { category: string | null; className?: string }) {
  const style = (category && STYLES[category]) || { icon: "🥐", bg: "bg-stone-100" };
  return (
    <div className={`flex items-center justify-center ${style.bg} ${className}`} aria-hidden="true">
      <span className="text-4xl">{style.icon}</span>
    </div>
  );
}
