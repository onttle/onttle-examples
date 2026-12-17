export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export const moreLink = "shrink-0 text-sm font-medium text-foreground underline underline-offset-4";

export const bigButton = "flex min-h-14 flex-1 items-center justify-center gap-2 px-5 text-lg font-semibold";
