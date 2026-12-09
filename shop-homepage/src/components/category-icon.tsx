/** Shown in place of a menu photo: one emoji per category on a muted block. */
const STYLES: Record<string, { icon: string; bg: string }> = {
  Bread: { icon: "🍞", bg: "bg-muted" },
  Cakes: { icon: "🍰", bg: "bg-muted" },
  "Baked goods": { icon: "🧁", bg: "bg-muted" },
  Drinks: { icon: "☕", bg: "bg-muted" },
};

export function CategoryIcon({ category, className = "" }: { category: string | null; className?: string }) {
  const style = (category && STYLES[category]) || { icon: "🥐", bg: "bg-muted" };
  return (
    <div className={`flex items-center justify-center ${style.bg} ${className}`} aria-hidden="true">
      <span className="text-4xl">{style.icon}</span>
    </div>
  );
}
